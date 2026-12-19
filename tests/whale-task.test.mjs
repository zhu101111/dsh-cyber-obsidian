import { test } from 'node:test'
import assert from 'node:assert/strict'
import { whaleTask, estimateUsageCost, TOOL_COOLDOWN_MS, WHALE_FULL_COST_CNY } from '../lib/index.mjs'

test('only a completed turn records success', () => {
  const active = whaleTask.apply(null, { seq: 1, type: 'turn/start' })
  assert.equal(active.phase, 'running')
  assert.equal(whaleTask.apply(active, { type: 'message' }), active)
  for (const reason of ['completed', { kind: 'completed' }, 'failed', 'cancelled', null, undefined]) {
    const result = whaleTask.apply(active, { seq: 2, type: 'turn/end', data: { reason } })
    assert.equal(result.phase, (reason?.kind ?? reason) === 'completed' ? 'completed' : 'stopped')
    assert.equal(whaleTask.stateSchema.parse(result), result)
  }
})

test('turn cost accumulates assistant/message usage and resets on next turn', () => {
  // 2026-12-18 10:00 Beijing time (Friday peak hour)
  const peakMs = Date.UTC(2026, 11, 18, 2, 0, 0)
  // 2026-12-19 10:00 Beijing time (Saturday valley hour)
  const valleyMs = Date.UTC(2026, 11, 19, 2, 0, 0)

  let s = whaleTask.apply(null, { seq: 1, type: 'turn/start', time: peakMs })
  assert.equal(s.turnCost, 0)

  // DeepSeek Flash peak: miss=2/M, out=8/M -> 500k miss (1.0) + 125k out (1.0) = 2.00 CNY (exact boundary)
  s = whaleTask.apply(s, {
    seq: 2,
    type: 'assistant/message',
    time: peakMs,
    data: {
      usage: { inputTokens: 500_000, cacheReadTokens: 0, outputTokens: 125_000 },
      message: { source: { model: 'deepseek-flash' } },
    },
  })
  assert.equal(s.turnCost, 2)
  assert.equal(s.turnCost > WHALE_FULL_COST_CNY, false)

  // Even the smallest billed cache hit can take a turn past the strict boundary.
  const withCache = whaleTask.apply(s, {
    seq: 3, type: 'assistant/message', time: valleyMs,
    data: { usage: { cacheReadTokens: 1 }, message: { source: { model: 'deepseek-flash' } } },
  })
  assert.equal(withCache.turnCost, 2.00000002)

  // Add 10k output tokens at valley (4/M -> 0.04 CNY) -> 2.04 CNY (> 2)
  s = whaleTask.apply(s, {
    seq: 3,
    type: 'assistant/message',
    time: valleyMs,
    data: {
      usage: { inputTokens: 0, cacheReadTokens: 0, outputTokens: 10_000 },
      message: { source: { model: 'deepseek-flash' } },
    },
  })
  assert.equal(s.turnCost, 2.04)
  assert.equal(s.turnCost > WHALE_FULL_COST_CNY, true)

  const ended = whaleTask.apply(s, { seq: 4, type: 'turn/end', time: valleyMs, data: { reason: { kind: 'completed' } } })
  assert.equal(ended.turnCost, 2.04)
  assert.equal(whaleTask.stateSchema.parse(ended), ended)

  // Next turn resets turnCost to 0
  const next = whaleTask.apply(ended, { seq: 5, type: 'turn/start', time: valleyMs + 1000 })
  assert.equal(next.turnCost, 0)

  // Verify Pro pricing (valley out = 13.5/M -> 200k out = 2.7 CNY)
  assert.equal(estimateUsageCost({ inputTokens: 0, cacheReadTokens: 0, outputTokens: 200_000 }, 'deepseek-v4-pro', valleyMs), 2.7)
})

test('tool call animation triggers at most once per 30 minutes per session', () => {
  const t0 = Date.UTC(2026, 11, 18, 12, 0, 0)
  let s = whaleTask.apply(null, { seq: 1, type: 'turn/start', time: t0 })

  // First tool call in session triggers immediately
  s = whaleTask.apply(s, { seq: 2, type: 'tool/call', time: t0 + 1000, data: { callId: 'c1', name: 'read_file' } })
  assert.equal(s.toolBurstSeq, 2)
  assert.equal(s.lastToolBurstAt, t0 + 1000)
  assert.equal(s.activeTools, 1)

  // Parallel / chained tool call 5 seconds later does NOT re-trigger
  s = whaleTask.apply(s, { seq: 3, type: 'tool/call', time: t0 + 6000, data: { callId: 'c2', name: 'grep' } })
  assert.equal(s.toolBurstSeq, 2)
  assert.equal(s.activeTools, 2)

  s = whaleTask.apply(s, { seq: 4, type: 'tool/result', time: t0 + 7000, data: {} })
  assert.equal(s.activeTools, 1)

  // Turn ends, new turn starts 10 minutes later: tool call STILL within 30 min -> no re-trigger
  s = whaleTask.apply(s, { seq: 5, type: 'turn/end', time: t0 + 8000, data: { reason: 'completed' } })
  assert.equal(s.activeTools, 0)
  assert.equal(s.toolBurstSeq, 2)

  s = whaleTask.apply(s, { seq: 6, type: 'turn/start', time: t0 + 10 * 60 * 1000 })
  s = whaleTask.apply(s, { seq: 7, type: 'tool/code-dispatch-start', time: t0 + 10 * 60 * 1000 + 500, data: { rootCallId: 'r1', name: 'exec' } })
  assert.equal(s.toolBurstSeq, 2)
  assert.equal(s.lastToolBurstAt, t0 + 1000)

  // 29m59s after first trigger: still in cooldown
  s = whaleTask.apply(s, { seq: 8, type: 'tool/call', time: t0 + 1000 + TOOL_COOLDOWN_MS - 1000, data: { callId: 'c3', name: 'run' } })
  assert.equal(s.toolBurstSeq, 2)

  // Exactly 30m after first trigger: triggers again!
  const tAfter = t0 + 1000 + TOOL_COOLDOWN_MS
  s = whaleTask.apply(s, { seq: 9, type: 'tool/call', time: tAfter, data: { callId: 'c4', name: 'run' } })
  assert.equal(s.toolBurstSeq, 9)
  assert.equal(s.lastToolBurstAt, tAfter)
  assert.equal(whaleTask.stateSchema.parse(s), s)

  // A separate session starts from null and triggers independently
  const other = whaleTask.apply(null, { seq: 1, type: 'tool/call', time: t0 + 5000, data: { callId: 'x1', name: 'read' } })
  assert.equal(other.toolBurstSeq, 1)
})
