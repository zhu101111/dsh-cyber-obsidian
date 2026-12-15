import { readdir, readFile, stat } from 'node:fs/promises'
import { homedir } from 'node:os'
import { basename, join } from 'node:path'

function pad2(n) {
  return String(n).padStart(2, '0')
}

export function formatLocalDay(date) {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`
}

/**
 * Decode DSH session workspace directory names like:
 *   --E-~5DE5~4F5C~7AD9--  -> E:\工作站
 *   --C-Users-demo-.dsh-- -> .dsh
 */
export function decodeWorkspaceDirName(encoded) {
  if (typeof encoded !== 'string' || !encoded) return '未命名工作区'
  let s = encoded.replace(/^--+|--+$/g, '')
  s = s.replace(/~([0-9A-Fa-f]{4})/g, (_, hex) => {
    const code = Number.parseInt(hex, 16)
    return Number.isFinite(code) ? String.fromCharCode(code) : _
  })
  // Extract the last meaningful path segment for clean display.
  const parts = s.split(/[-\\/]+/).filter(Boolean)
  if (parts.length === 0) return encoded
  if (parts.length === 1) return parts[0]
  // Handle Windows drive letter prefix like ["E", "工作站"] -> "工作站"
  const last = parts[parts.length - 1]
  if (last === 'dsh' && parts.length >= 2) return '.dsh'
  return last
}

async function readUsageJson(dshHome) {
  const usagePath = join(dshHome, '.dshw-usage.json')
  try {
    const raw = await readFile(usagePath, 'utf8')
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

async function scanSessionsFromDisk(dshHome) {
  const sessionsRoot = join(dshHome, 'sessions')
  const workspaces = []
  const sessions = []
  let wsDirs
  try {
    wsDirs = await readdir(sessionsRoot, { withFileTypes: true })
  } catch {
    return { workspaces, sessions }
  }

  for (const wsDir of wsDirs) {
    if (!wsDir.isDirectory()) continue
    const wsPath = join(sessionsRoot, wsDir.name)
    const label = decodeWorkspaceDirName(wsDir.name)
    let children
    try {
      children = await readdir(wsPath, { withFileTypes: true })
    } catch {
      continue
    }
    let count = 0
    for (const child of children) {
      if (!child.isDirectory()) continue
      const sessDir = join(wsPath, child.name)
      let updatedAt = 0
      let sizeBytes = 0
      try {
        const files = await readdir(sessDir, { withFileTypes: true })
        for (const f of files) {
          if (!f.isFile()) continue
          const st = await stat(join(sessDir, f.name)).catch(() => null)
          if (st) {
            sizeBytes += st.size
            if (st.mtimeMs > updatedAt) updatedAt = st.mtimeMs
          }
        }
        if (updatedAt === 0) {
          const st = await stat(sessDir).catch(() => null)
          if (st) updatedAt = st.mtimeMs
        }
      } catch {
        continue
      }
      if (sizeBytes === 0 && updatedAt === 0) continue
      count += 1
      sessions.push({
        id: child.name,
        workspaceId: wsDir.name,
        workspaceLabel: label,
        updatedAt,
        day: updatedAt > 0 ? formatLocalDay(new Date(updatedAt)) : '',
        sizeBytes,
      })
    }
    if (count > 0) {
      workspaces.push({ id: wsDir.name, label, sessionCount: count })
    }
  }

  workspaces.sort((a, b) => b.sessionCount - a.sessionCount || a.label.localeCompare(b.label))
  return { workspaces, sessions }
}

async function enrichFromHostServices(ctx, diskData) {
  const workspaceMap = new Map()
  for (const w of diskData.workspaces) {
    workspaceMap.set(w.label.toLowerCase(), { ...w })
  }

  let registryWorkspaces = []
  try {
    const registry = ctx?.get?.('workspaceRegistry')
    if (registry && typeof registry.list === 'function') {
      const list = await registry.list()
      if (Array.isArray(list)) registryWorkspaces = list
    }
  } catch {
    registryWorkspaces = []
  }

  const sessionToWs = new Map()
  for (const rw of registryWorkspaces) {
    const label = (typeof rw?.name === 'string' && rw.name.trim())
      ? rw.name.trim()
      : (typeof rw?.path === 'string' && rw.path ? basename(rw.path) : '')
    if (!label) continue
    const ids = Array.isArray(rw?.sessionIds) ? rw.sessionIds : []
    for (const sid of ids) sessionToWs.set(sid, label)
    const key = label.toLowerCase()
    if (!workspaceMap.has(key)) {
      workspaceMap.set(key, { id: rw.id || label, label, sessionCount: ids.length })
    } else if (ids.length > workspaceMap.get(key).sessionCount) {
      workspaceMap.get(key).sessionCount = ids.length
    }
  }

  const sessions = diskData.sessions.map((s) => {
    const regLabel = sessionToWs.get(s.id)
    return regLabel ? { ...s, workspaceLabel: regLabel } : s
  })

  // Recount workspace sessions cleanly from deduplicated sessions.
  const countByLabel = new Map()
  for (const s of sessions) {
    countByLabel.set(s.workspaceLabel, (countByLabel.get(s.workspaceLabel) || 0) + 1)
  }
  const workspaces = Array.from(countByLabel.entries())
    .map(([label, sessionCount]) => ({ id: label, label, sessionCount }))
    .sort((a, b) => b.sessionCount - a.sessionCount || a.label.localeCompare(b.label))

  return { workspaces, sessions }
}

function buildDayRange(endDate, totalDays) {
  const days = []
  const base = new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate())
  for (let i = totalDays - 1; i >= 0; i--) {
    const d = new Date(base)
    d.setDate(base.getDate() - i)
    days.push(formatLocalDay(d))
  }
  return days
}

export async function collectDashboardStats(ctx, options = {}) {
  const dshHome = options.dshHome || process.env.DSH_HOME || join(homedir(), '.dsh')
  const now = options.now instanceof Date ? options.now : new Date()
  const rawDays = Number(options.days)
  const rangeDays = rawDays === 7 ? 7 : (rawDays === 90 ? 90 : 30)
  const filterWorkspace = typeof options.workspace === 'string' && options.workspace && options.workspace !== 'all'
    ? options.workspace
    : 'all'
  const filterModel = typeof options.model === 'string' && options.model && options.model !== 'all'
    ? options.model
    : 'all'

  const [usage, diskData] = await Promise.all([
    readUsageJson(dshHome),
    scanSessionsFromDisk(dshHome),
  ])
  const { workspaces, sessions } = await enrichFromHostServices(ctx, diskData)

  const rangeDayList = buildDayRange(now, rangeDays)
  const rangeDaySet = new Set(rangeDayList)
  const heatmapDayList = buildDayRange(now, 84) // 12 weeks x 7 days
  const heatmapDaySet = new Set(heatmapDayList)

  const allEvents = Array.isArray(usage.events) ? usage.events : []
  const historyMap = (usage.history && typeof usage.history === 'object') ? usage.history : {}

  // Available models across all recorded events
  const modelTotalsAll = new Map()
  for (const ev of allEvents) {
    const m = typeof ev?.model === 'string' && ev.model.trim() ? ev.model.trim() : 'unknown'
    modelTotalsAll.set(m, (modelTotalsAll.get(m) || 0) + 1)
  }
  const availableModels = Array.from(modelTotalsAll.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([name, count]) => ({ name, count }))

  // Filtered sessions (workspace + date range)
  const wsSessions = filterWorkspace === 'all'
    ? sessions
    : sessions.filter((s) => s.workspaceLabel === filterWorkspace)
  const activeSessionsInRange = wsSessions.filter((s) => s.day && rangeDaySet.has(s.day))

  // Filtered events (date range + model)
  const filteredEvents = allEvents.filter((ev) => {
    if (!ev || typeof ev !== 'object') return false
    const day = typeof ev.day === 'string' ? ev.day : (ev.ts ? formatLocalDay(new Date(ev.ts)) : '')
    if (!day || !rangeDaySet.has(day)) return false
    const m = typeof ev.model === 'string' && ev.model.trim() ? ev.model.trim() : 'unknown'
    if (filterModel !== 'all' && m !== filterModel) return false
    return true
  })

  let totalTokens = 0
  let totalTurns = filteredEvents.length
  let totalEventCost = 0
  const byModel = new Map()
  const byDay = new Map()

  for (const day of rangeDayList) {
    byDay.set(day, { day, turns: 0, tokens: 0, cost: 0, sessions: 0 })
  }

  for (const ev of filteredEvents) {
    const day = typeof ev.day === 'string' ? ev.day : formatLocalDay(new Date(ev.ts))
    const tokens = Number(ev.tokens) || 0
    const cost = Number(ev.cost) || 0
    const model = typeof ev.model === 'string' && ev.model.trim() ? ev.model.trim() : 'unknown'

    totalTokens += tokens
    totalEventCost += cost

    const mRow = byModel.get(model) || { model, turns: 0, tokens: 0, cost: 0 }
    mRow.turns += 1
    mRow.tokens += tokens
    mRow.cost += cost
    byModel.set(model, mRow)

    const dRow = byDay.get(day)
    if (dRow) {
      dRow.turns += 1
      dRow.tokens += tokens
      dRow.cost += cost
    }
  }

  // Merge daily history cost where events weren't logged individually
  let totalHistoryCost = 0
  for (const day of rangeDayList) {
    const dRow = byDay.get(day)
    const histCost = Number(historyMap[day]) || 0
    if (filterModel === 'all' && histCost > dRow.cost) {
      dRow.cost = histCost
    }
    totalHistoryCost += dRow.cost
  }

  for (const s of activeSessionsInRange) {
    const dRow = byDay.get(s.day)
    if (dRow) dRow.sessions += 1
  }

  // Build 84-day GitHub-style heatmap
  const heatMap = new Map()
  for (const day of heatmapDayList) {
    heatMap.set(day, { day, turns: 0, tokens: 0, cost: 0, sessions: 0, score: 0, level: 0 })
  }
  for (const ev of allEvents) {
    const day = typeof ev?.day === 'string' ? ev.day : (ev?.ts ? formatLocalDay(new Date(ev.ts)) : '')
    if (!day || !heatmapDaySet.has(day)) continue
    const m = typeof ev?.model === 'string' && ev.model.trim() ? ev.model.trim() : 'unknown'
    if (filterModel !== 'all' && m !== filterModel) continue
    const cell = heatMap.get(day)
    if (cell) {
      cell.turns += 1
      cell.tokens += Number(ev.tokens) || 0
      cell.cost += Number(ev.cost) || 0
    }
  }
  for (const day of heatmapDayList) {
    const cell = heatMap.get(day)
    const histCost = Number(historyMap[day]) || 0
    if (filterModel === 'all' && histCost > cell.cost) cell.cost = histCost
  }
  for (const s of wsSessions) {
    if (!s.day || !heatmapDaySet.has(s.day)) continue
    const cell = heatMap.get(s.day)
    if (cell) cell.sessions += 1
  }

  const heatmapCells = Array.from(heatMap.values())
  for (const cell of heatmapCells) {
    cell.score = cell.turns > 0
      ? cell.turns
      : (cell.cost > 0 ? Math.max(1, Math.round(cell.cost * 4)) : cell.sessions)
  }
  const nonZeroScores = heatmapCells.map((c) => c.score).filter((x) => x > 0).sort((a, b) => a - b)
  const q1 = nonZeroScores.length ? nonZeroScores[Math.floor(nonZeroScores.length * 0.25)] : 1
  const q2 = nonZeroScores.length ? nonZeroScores[Math.floor(nonZeroScores.length * 0.50)] : 3
  const q3 = nonZeroScores.length ? nonZeroScores[Math.floor(nonZeroScores.length * 0.75)] : 8
  for (const cell of heatmapCells) {
    if (cell.score <= 0) cell.level = 0
    else if (cell.score <= q1) cell.level = 1
    else if (cell.score <= q2) cell.level = 2
    else if (cell.score <= q3) cell.level = 3
    else cell.level = 4
  }

  // Active days & current streak
  const trend = Array.from(byDay.values())
  const activeDaysInRange = trend.filter((d) => d.turns > 0 || d.cost > 0 || d.sessions > 0).length
  let streakDays = 0
  for (let i = heatmapCells.length - 1; i >= 0; i--) {
    if (heatmapCells[i].score > 0) streakDays += 1
    else if (i < heatmapCells.length - 1) break
  }

  // Top workspace
  const topWorkspace = workspaces[0] || { label: '—', sessionCount: 0 }

  // Model breakdown sorted by tokens desc then turns desc
  const modelBreakdown = Array.from(byModel.values())
    .sort((a, b) => b.tokens - a.tokens || b.turns - a.turns)
    .map((m) => ({
      ...m,
      share: totalTokens > 0 ? (m.tokens / totalTokens) : (totalTurns > 0 ? m.turns / totalTurns : 0),
    }))
  const topModel = modelBreakdown[0] || { model: '—', turns: 0, tokens: 0, cost: 0, share: 0 }

  const todayKey = formatLocalDay(now)
  const todayCost = Number(usage.todayUsage) || Number(historyMap[todayKey]) || 0
  const balance = Number.isFinite(Number(usage.lastBalance)) ? Number(usage.lastBalance) : null
  const currency = typeof usage.lastCurrency === 'string' ? usage.lastCurrency : 'CNY'

  return {
    ok: true,
    generatedAt: now.toISOString(),
    hasUsage: Array.isArray(usage.events),
    filters: { days: rangeDays, workspace: filterWorkspace, model: filterModel },
    workspaces,
    availableModels,
    overview: {
      totalSessions: wsSessions.length,
      activeSessionsInRange: activeSessionsInRange.length,
      totalTurns,
      totalTokens,
      totalCost: Number((totalHistoryCost || totalEventCost).toFixed(2)),
      activeDays: activeDaysInRange,
      streakDays,
      topWorkspaceLabel: topWorkspace.label,
      topWorkspaceSessions: topWorkspace.sessionCount,
      topModelName: topModel.model,
      topModelShare: Math.round((topModel.share || 0) * 100),
      topModelTurns: topModel.turns,
      balance,
      todayCost: Number(todayCost.toFixed(2)),
      currency,
    },
    heatmap: heatmapCells,
    trend,
    models: modelBreakdown,
  }
}
