import { collectDashboardStats } from './stats.mjs'

export const name = 'dsh-cyber-obsidian'
export const inject = ['webServer', 'sessionProjections']

export const WHALE_FULL_COST_CNY = 2
export const TOOL_COOLDOWN_MS = 30 * 60 * 1000

const PEAK_HOURS = [
  [9, 12],
  [14, 18],
]
const BASE_PRICE = { hit: [0.02, 0.04], miss: [1, 2], out: [4, 8] }
const PRO_PRICE = { hit: [0.15, 0.3], miss: [4.5, 9.0], out: [13.5, 27.0] }
const PRICING = {
  'deepseek-flash': BASE_PRICE,
  'deepseek-v4-flash-vision-exp': BASE_PRICE,
  'deepseek-v4-flash': BASE_PRICE,
  'deepseek-v4-pro': PRO_PRICE,
  _default: BASE_PRICE,
}
const WEEKEND_VALLEY_FROM_SEC = Math.floor(Date.UTC(2026, 7, 22, 16, 0, 0) / 1000)
const HOLIDAY_VALLEY_FROM_SEC = Math.floor(Date.UTC(2026, 8, 18, 16, 0, 0) / 1000)
const HOLIDAY_VALLEY = {
  '2026-01-01': 1, '2026-01-02': 1, '2026-01-03': 1,
  '2026-02-15': 1, '2026-02-16': 1, '2026-02-17': 1, '2026-02-18': 1, '2026-02-19': 1,
  '2026-02-20': 1, '2026-02-21': 1, '2026-02-22': 1, '2026-02-23': 1,
  '2026-04-04': 1, '2026-04-05': 1, '2026-04-06': 1,
  '2026-05-01': 1, '2026-05-02': 1, '2026-05-03': 1, '2026-05-04': 1, '2026-05-05': 1,
  '2026-06-19': 1, '2026-06-20': 1, '2026-06-21': 1,
  '2026-09-25': 1, '2026-09-26': 1, '2026-09-27': 1,
  '2026-10-01': 1, '2026-10-02': 1, '2026-10-03': 1, '2026-10-04': 1,
  '2026-10-05': 1, '2026-10-06': 1, '2026-10-07': 1,
}

function priceForModel(model) {
  const m = String(model || '').toLowerCase()
  for (const key of Object.keys(PRICING)) {
    if (key !== '_default' && m.includes(key)) return PRICING[key]
  }
  return PRICING._default
}

export function isPeakTime(timeSec) {
  const n = Number(timeSec)
  if (!Number.isFinite(n)) return false
  const bj = new Date(n * 1000 + 8 * 3600 * 1000)
  if (n >= WEEKEND_VALLEY_FROM_SEC) {
    const dow = bj.getUTCDay()
    if (dow === 0 || dow === 6) return false
  }
  if (n >= HOLIDAY_VALLEY_FROM_SEC && HOLIDAY_VALLEY[bj.toISOString().slice(0, 10)]) {
    return false
  }
  const hour = bj.getUTCHours()
  return PEAK_HOURS.some(([start, end]) => hour >= start && hour < end)
}

function eventTimeMs(event) {
  const raw = event?.time ?? event?.ts ?? event?.timestamp
  if (typeof raw === 'number' && Number.isFinite(raw) && raw > 0) {
    return raw < 1e12 ? Math.round(raw * 1000) : Math.round(raw)
  }
  return Date.now()
}

function roundMoney(value) {
  // Rates have two decimal places per million tokens. Keep cache hits
  // precise across steps so rounding never changes the 2 CNY threshold.
  return Math.round((Number(value) || 0) * 1e8) / 1e8
}

export function estimateUsageCost(usage, model, timeMs) {
  if (!usage || typeof usage !== 'object') return 0
  const input = Math.max(0, Number(usage.inputTokens) || 0)
  const cache = Math.max(0, Number(usage.cacheReadTokens) || 0)
  const output = Math.max(0, Number(usage.outputTokens) || 0)
  if (input === 0 && cache === 0 && output === 0) return 0
  const p = priceForModel(model)
  const off = isPeakTime(Math.floor(timeMs / 1000)) ? 1 : 0
  return roundMoney((cache / 1e6) * p.hit[off] + (input / 1e6) * p.miss[off] + (output / 1e6) * p.out[off])
}

const phaseSchema = {
  parse(value) {
    if (value === null) return value
    if (
      value &&
      typeof value === 'object' &&
      Number.isSafeInteger(value.seq) &&
      ['running', 'completed', 'stopped'].includes(value.phase) &&
      typeof value.turnCost === 'number' && Number.isFinite(value.turnCost) && value.turnCost >= 0 &&
      Number.isSafeInteger(value.activeTools) && value.activeTools >= 0 &&
      Number.isSafeInteger(value.toolBurstSeq) && value.toolBurstSeq >= 0 &&
      typeof value.lastToolBurstAt === 'number' && Number.isFinite(value.lastToolBurstAt) && value.lastToolBurstAt >= 0
    ) return value
    throw new TypeError('Invalid whale task phase')
  },
}
export const whaleTask = {
  key: 'cyberWhaleTask', stateVersion: 2, stateSchema: phaseSchema,
  init: () => null,
  apply(state, event) {
    if (event.type === 'turn/start') {
      return {
        seq: event.seq,
        phase: 'running',
        turnCost: 0,
        activeTools: 0,
        toolBurstSeq: state?.toolBurstSeq ?? 0,
        lastToolBurstAt: state?.lastToolBurstAt ?? 0,
      }
    }
    if (event.type === 'assistant/message') {
      if (!state || state.phase !== 'running') return state
      const cost = estimateUsageCost(event.data?.usage, event.data?.message?.source?.model, eventTimeMs(event))
      if (cost <= 0) return state
      return {
        ...state,
        seq: Number.isSafeInteger(event.seq) ? event.seq : state.seq,
        turnCost: roundMoney(state.turnCost + cost),
      }
    }
    if (event.type === 'tool/call' || event.type === 'tool/code-dispatch-start') {
      const at = eventTimeMs(event)
      const lastAt = state?.lastToolBurstAt ?? 0
      const canTrigger = lastAt === 0 || (at - lastAt) >= TOOL_COOLDOWN_MS
      return {
        seq: Number.isSafeInteger(event.seq) ? event.seq : (state?.seq ?? 0),
        phase: state?.phase ?? 'running',
        turnCost: state?.turnCost ?? 0,
        activeTools: (state?.activeTools ?? 0) + 1,
        toolBurstSeq: canTrigger && Number.isSafeInteger(event.seq) ? event.seq : (state?.toolBurstSeq ?? 0),
        lastToolBurstAt: canTrigger ? at : lastAt,
      }
    }
    if (event.type === 'tool/result' || event.type === 'tool/code-dispatch') {
      if (!state || state.activeTools <= 0) return state
      return {
        ...state,
        seq: Number.isSafeInteger(event.seq) ? event.seq : state.seq,
        activeTools: Math.max(0, state.activeTools - 1),
      }
    }
    if (event.type !== 'turn/end') return state
    const reason = event.data?.reason
    return {
      seq: event.seq,
      phase: (reason?.kind ?? reason) === 'completed' ? 'completed' : 'stopped',
      turnCost: state?.turnCost ?? 0,
      activeTools: 0,
      toolBurstSeq: state?.toolBurstSeq ?? 0,
      lastToolBurstAt: state?.lastToolBurstAt ?? 0,
    }
  },
  wire: { viewSchema: phaseSchema, view: state => state },
}

const MAX_BODY_BYTES = 64 * 1024
const CACHE_TTL_MS = 8000

function headerOf(headers, key) {
  if (headers instanceof Headers) return headers.get(key) ?? undefined
  const val = headers?.[key]
  return typeof val === 'string' ? val : undefined
}

function isLoopbackHostname(hostname) {
  if (hostname === 'localhost' || hostname === '[::1]' || hostname === '::1') return true
  const parts = hostname.split('.')
  return parts.length === 4 && parts[0] === '127' && parts.every((p) => /^\d{1,3}$/.test(p) && Number(p) <= 255)
}

function isTrustedRequest(req) {
  const host = headerOf(req.headers, 'host')
  if (host === undefined) return false
  let hostUrl
  try {
    hostUrl = new URL(`http://${host}`)
  } catch {
    return false
  }
  if (!isLoopbackHostname(hostUrl.hostname)) return false
  if (headerOf(req.headers, 'sec-fetch-site') === 'cross-site') return false
  const origin = headerOf(req.headers, 'origin')
  if (origin === undefined) return true
  try {
    return new URL(origin).host === hostUrl.host
  } catch {
    return false
  }
}

async function readJsonBody(req) {
  const chunks = []
  let total = 0
  for await (const chunk of req) {
    total += chunk.length
    if (total > MAX_BODY_BYTES) throw new Error('request body too large')
    chunks.push(chunk)
  }
  const text = Buffer.concat(chunks).toString('utf8').trim()
  return text ? JSON.parse(text) : {}
}

function sendJson(res, status, payload) {
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
  })
  res.end(JSON.stringify(payload))
}

export async function apply(ctx) {
  await ctx.sessionProjections.register(whaleTask)
  const cache = new Map()

  const route = {
    kind: 'prefix',
    path: '/cyber-obsidian',
    handler: async (req, res) => {
      if (!isTrustedRequest(req)) {
        sendJson(res, 403, { ok: false, error: 'forbidden' })
        return
      }
      const url = new URL(req.url ?? '/', 'http://localhost')
      const subPath = url.pathname.startsWith('/cyber-obsidian/')
        ? url.pathname.slice('/cyber-obsidian/'.length)
        : ''

      if (subPath !== 'stats') {
        sendJson(res, 404, { ok: false, error: 'not found' })
        return
      }

      let params = {}
      try {
        if (req.method === 'POST') {
          params = await readJsonBody(req)
        } else if (req.method === 'GET') {
          params = {
            days: url.searchParams.get('days') || '30',
            workspace: url.searchParams.get('workspace') || 'all',
            model: url.searchParams.get('model') || 'all',
            force: url.searchParams.get('force') === '1',
          }
        } else {
          sendJson(res, 405, { ok: false, error: 'method not allowed' })
          return
        }
      } catch (err) {
        sendJson(res, 400, { ok: false, error: String(err?.message ?? err) })
        return
      }

      const days = Number(params.days) === 7 ? 7 : (Number(params.days) === 90 ? 90 : 30)
      const workspace = typeof params.workspace === 'string' && params.workspace ? params.workspace : 'all'
      const model = typeof params.model === 'string' && params.model ? params.model : 'all'
      const force = Boolean(params.force)
      const cacheKey = `${days}|${workspace}|${model}`

      const hit = cache.get(cacheKey)
      if (!force && hit && (Date.now() - hit.at) < CACHE_TTL_MS) {
        sendJson(res, 200, hit.data)
        return
      }

      try {
        const data = await collectDashboardStats(ctx, { days, workspace, model })
        cache.set(cacheKey, { at: Date.now(), data })
        sendJson(res, 200, data)
      } catch (err) {
        sendJson(res, 500, { ok: false, error: String(err?.message ?? err) })
      }
    },
  }

  ctx.effect(() => ctx.webServer.register(route), 'cyber-obsidian: /cyber-obsidian route')
}
