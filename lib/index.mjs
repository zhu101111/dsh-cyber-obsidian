import { collectDashboardStats } from './stats.mjs'

export const name = 'dsh-cyber-obsidian'
export const inject = ['webServer', 'sessionProjections']

const phaseSchema = {
  parse(value) {
    if (value === null || (Number.isSafeInteger(value?.seq) &&
        ['running','completed','stopped'].includes(value.phase))) return value
    throw new TypeError('Invalid whale task phase')
  },
}
export const whaleTask = {
  key: 'cyberWhaleTask', stateVersion: 1, stateSchema: phaseSchema,
  init: () => null,
  apply(state, event) {
    if (event.type === 'turn/start') return {seq:event.seq, phase:'running'}
    if (event.type !== 'turn/end') return state
    const reason = event.data?.reason
    return {seq:event.seq, phase:(reason?.kind ?? reason) === 'completed' ? 'completed' : 'stopped'}
  },
  wire: {viewSchema:phaseSchema, view:state=>state},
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
