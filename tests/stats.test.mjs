import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { collectDashboardStats, decodeWorkspaceDirName } from '../lib/stats.mjs'

test('decodeWorkspaceDirName decodes unicode escape and extracts folder name', () => {
  assert.equal(decodeWorkspaceDirName('--E-~5DE5~4F5C~7AD9--'), '工作站')
  assert.equal(decodeWorkspaceDirName('--D-AI--'), 'AI')
  assert.equal(decodeWorkspaceDirName('--C-Users-demo-.dsh--'), '.dsh')
})

test('collectDashboardStats aggregates usage events, sessions, heatmap, and filters', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'dsh-co-test-'))
  try {
    const now = new Date('2026-12-15T12:00:00+08:00')
    await mkdir(join(dir, 'sessions', '--E-~5DE5~4F5C~7AD9--', 'sess-1'), { recursive: true })
    await writeFile(join(dir, 'sessions', '--E-~5DE5~4F5C~7AD9--', 'sess-1', 'session.v4.jsonl.zstd'), 'abc123')
    await mkdir(join(dir, 'sessions', '--D-AI--', 'sess-2'), { recursive: true })
    await writeFile(join(dir, 'sessions', '--D-AI--', 'sess-2', 'session.v4.jsonl.zstd'), 'xyz')

    const usage = {
      date: '2026-12-15',
      lastBalance: 24.01,
      todayUsage: 0.42,
      lastCurrency: 'CNY',
      history: {
        '2026-12-14': 0.70,
        '2026-12-15': 0.42,
      },
      events: [
        { ts: Date.parse('2026-12-14T10:00:00Z'), day: '2026-12-14', model: 'deepseek-flash', cost: 0.30, tokens: 1200000 },
        { ts: Date.parse('2026-12-14T11:00:00Z'), day: '2026-12-14', model: 'deepseek-v4-pro', cost: 0.40, tokens: 300000 },
        { ts: Date.parse('2026-12-15T01:00:00Z'), day: '2026-12-15', model: 'deepseek-flash', cost: 0.42, tokens: 500000 },
      ],
    }
    await writeFile(join(dir, '.dshw-usage.json'), JSON.stringify(usage), 'utf8')

    const stats = await collectDashboardStats(null, { dshHome: dir, now, days: 30 })
    assert.equal(stats.ok, true)
    assert.equal(stats.overview.totalSessions, 2)
    assert.equal(stats.overview.totalTurns, 3)
    assert.equal(stats.overview.totalTokens, 2000000)
    assert.equal(stats.overview.topModelName, 'deepseek-flash')
    assert.equal(stats.overview.balance, 24.01)
    assert.equal(stats.overview.todayCost, 0.42)
    assert.equal(stats.heatmap.length, 84)
    assert.equal(stats.trend.length, 30)
    assert.equal(stats.models.length, 2)

    const filtered = await collectDashboardStats(null, { dshHome: dir, now, days: 7, model: 'deepseek-v4-pro' })
    assert.equal(filtered.overview.totalTurns, 1)
    assert.equal(filtered.overview.totalTokens, 300000)
    assert.equal(filtered.trend.length, 7)
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})
