import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'

const source = readFileSync(new URL('../lib/client.js', import.meta.url), 'utf8')

// Drive the actual client factory with a single frame clock. Record drawing
// operations rather than comparing platform-dependent font pixels.
function client(prefs = {}, hero = true) {
  const nodes = new Map(), events = new Map(), frames = new Map(), timers = new Map()
  const store = new Map([['dsh.cyberObsidian.prefs', JSON.stringify({ codeFold: false, ...prefs })]])
  const drawn = new Set()
  let time = 1000, id = 0
  const ctx = new Proxy({
    createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
    letterSpacing: '0px', measureText: () => ({ width: 6 }),
    drawImage: (...args) => drawn.add(args[0].width === 48 ? 'mote' : args.length === 9 ? 'aurora' : 'drawImage'),
    createRadialGradient: () => ({ addColorStop() {} }),
    createLinearGradient: () => ({ addColorStop() {} }),
  }, { get: (obj, key) => obj[key] ?? (() => drawn.add(key)) })
  function element() {
    const attrs = new Map()
    return {
      dataset: {}, isConnected: true,
      hasAttribute: key => attrs.has(key), getAttribute: key => attrs.get(key),
      toggleAttribute: (key, force) => force ? attrs.set(key, '') : attrs.delete(key),
      setAttribute: (key, val) => attrs.set(key, val), removeAttribute: key => attrs.delete(key),
      appendChild: el => nodes.set(el.id, el), insertBefore: el => nodes.set(el.id, el),
      querySelector: () => null, closest: () => null, getContext: () => ctx,
    }
  }
  const listeners = {
    addEventListener: (name, fn) => events.set(name, fn),
    removeEventListener: name => events.delete(name),
  }
  const motion = { ...listeners, matches: false }
  const document = {
    ...listeners, body: element(), head: element(), documentElement: element(),
    querySelectorAll: () => [], getElementById: key => nodes.get(key), createElement: element,
    querySelector: sel => hero && sel.includes('_composerHero') ? document.body : null,
  }
  let taskWatcher = null
  const hooks = {
    refs: [],
    refIdx: 0,
    effectCleanup: null,
  }
  const fakeReact = {
    useRef: init => {
      const i = hooks.refIdx++
      if (!hooks.refs[i]) hooks.refs[i] = { current: init }
      return hooks.refs[i]
    },
    useEffect: fn => { hooks.effectCleanup?.(); hooks.effectCleanup = fn() || null },
    useState: init => [typeof init === 'function' ? init() : init, () => {}],
    useMemo: fn => fn(),
    useCallback: fn => fn,
    createElement: () => null,
    Fragment: Symbol('Fragment'),
  }
  const fakeCtx = {
    slots: {
      inject: (_name, fn) => fn(),
      register: (meta, comp) => {
        if (meta?.id === 'cyber-whale-task') {
          taskWatcher = props => { hooks.refIdx = 0; return comp(props) }
        }
        return () => {}
      },
    },
    settings: { register: () => () => {} },
    effect: fn => fn(),
  }
  const window = {
    ...listeners, innerWidth: 460, innerHeight: 310,
    __ModuleLoader__: {
      load: mod => {
        const exp = mod.factory(name => (name === 'react' ? fakeReact : {}))
        exp?.apply?.(fakeCtx)
        return exp
      },
    },
  }
  runInNewContext(source, {
    Math, window, document, innerWidth: 460, innerHeight: 310, matchMedia: () => motion, performance: { now: () => time },
    localStorage: { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) },
    requestAnimationFrame: fn => { frames.set(++id, fn); return id },
    cancelAnimationFrame: key => frames.delete(key),
    setTimeout: (fn, delay) => { timers.set(++id, { fn, at: time + delay }); return id },
    clearTimeout: key => timers.delete(key),
  })
  function advance(ms) {
    time += ms
    for (const [key, timer] of timers) {
      if (timer.at > time) continue
      timers.delete(key)
      timer.fn()
    }
  }
  const frame = (ms = 60) => {
    advance(ms)
    assert.equal(frames.size, 1)
    const [fn] = frames.values()
    frames.clear()
    drawn.clear()
    fn(time)
    return drawn
  }
  const click = () => events.get('click')({ button: 0, detail: 1, clientX: 148, clientY: 93, target: {} })
  return { now: () => time, api: window.__dshCyberObsidian, frame, frames, events, motion, click, document, window, timers, nodes, advance, taskWatcher }
}

test('switching palette changes the actual motion even with a fixed tint', () => {
  const { api, frame, click } = client({ bgStyle: 'ocean' })
  assert.ok(frame().has('drawImage'))
  api.setPref('palette', 'charcoal')
  click()
  const embers = frame()
  assert.ok(embers.has('mote') && !embers.has('drawImage') && !embers.has('stroke'))
  api.setPref('palette', 'amethyst')
  const aurora = frame()
  assert.ok(aurora.has('mote') && aurora.has('aurora') && !aurora.has('drawImage'))
  api.setPref('palette', 'graphite')
  const contours = frame()
  assert.ok(contours.has('stroke') && !contours.has('ellipse') && !contours.has('closePath'))
  click()
  assert.ok(frame().has('closePath'))
  assert.equal(api.getState().bgStyle, 'ocean')
  api.setPref('palette', 'invalid')
  assert.ok(frame().has('drawImage'))
})

test('chat ambience, interaction, disabled and reduced motion keep separate behavior', () => {
  const { api, frame, click, frames, events, motion, document, window, timers } = client({ bgStyle: 'prism' }, false)
  assert.equal(api.getState().bgStyle, 'theme')
  click()
  assert.ok(!frame().has('drawImage'))
  api.setPref('chatBg', 'ripple')
  assert.ok(frame().has('drawImage'))
  api.setPref('chatBg', 'off')
  assert.deepEqual([...frame()], ['clearRect'])
  assert.equal(frames.size, 0)
  api.setPref('chatBg', 'ripple')
  motion.matches = true
  events.get('change')()
  assert.ok(!frame().has('drawImage'))
  click()
  assert.equal(frames.size, 0)
  motion.matches = false
  events.get('change')()
  assert.ok(frame().has('drawImage'))
  document.hidden = true
  events.get('visibilitychange')()
  assert.equal(frames.size, 0)
  assert.equal(timers.size, 0)
  document.hidden = false
  events.get('visibilitychange')()
  assert.ok(frame().has('drawImage'))
  window.__dshCoStopMatrix()
  assert.equal(frames.size, 0)
  assert.equal(timers.size, 0)
  assert.ok(!events.has('click') && !events.has('change'))
})

test('resize bursts reuse the previous bitmap and only allocate at the final size', () => {
  const { window, nodes, events, frame, advance } = client()
  const canvas = nodes.get('dsh-co-matrix-canvas')
  frame()
  for (let i = 0; i < 10; i++) {
    window.innerWidth += 5
    events.get('resize')()
    advance(20)
    assert.equal(canvas.width, 460)
  }
  advance(100)
  assert.equal(canvas.width, 510)
  assert.ok(frame().has('drawImage'))
})

test('a pointer click wakes a sleeping background without queuing duplicate paints', () => {
  const { frame, frames, timers, click, window } = client({ palette: 'graphite', perfMode: 'eco' })
  frame()
  assert.equal(frames.size, 0)
  assert.equal(timers.size, 1)
  click()
  click()
  assert.equal(timers.size, 0)
  assert.ok(frame(5).has('closePath'))
  window.__dshCoStopMatrix()
  assert.equal(timers.size + frames.size, 0)
})

test('high DPI backdrop respects the pixel budget when switching performance modes', () => {
  const { window, nodes, events, frame, advance, api } = client()
  const canvas = nodes.get('dsh-co-matrix-canvas')
  window.innerWidth = 2560
  window.innerHeight = 1600
  window.devicePixelRatio = 2
  events.get('resize')()
  advance(100)
  frame()
  assert.ok(canvas.width * canvas.height <= 2800000 && canvas.width > 2000)
  api.setPref('perfMode', 'eco')
  advance(100)
  frame()
  assert.ok(canvas.width * canvas.height <= 1440000 && canvas.width > 1400)
})

test('window blur suspends paints, focus resumes once, disposal removes handlers', () => {
  const { frame, frames, events, timers, window, document, advance } = client()
  frame()
  events.get('blur')({ type: 'blur' })
  advance(1000)
  assert.equal(timers.size + frames.size, 0)
  assert.ok(document.body.hasAttribute('data-co-paused'))
  events.get('focus')({ type: 'focus' })
  events.get('focus')({ type: 'focus' })
  assert.ok(frame().has('drawImage'))
  assert.ok(!document.body.hasAttribute('data-co-paused'))
  window.__dshCoStopMatrix()
  assert.ok(!events.has('focus') && !events.has('blur'))
})

test('the whale pursues across the composer and dives back to the keyboard', () => {
  const { api, document, events, frames, advance, motion, now } = client({ perfMode: 'eco' })
  const make = document.createElement
  let wrap
  document.createElement = () => ({
    ...make(), style: {},
    append() {},
    appendChild(el) { if (el.className === 'dsh-co-whale-wrap') wrap = el },
  })
  const card = {
    ...make(), getClientRects: () => [{}],
    getBoundingClientRect: () => ({ top: 210, left: 20, width: 420, height: 80 }),
  }
  document.querySelectorAll = s => s === '[data-composer-card]' ? [card] : []
  api.setPref('petSkin', 'aurora')
  function run(ms) {
    for (let i = 0; i < ms; i += 16) {
      advance(16)
      const ready = [...frames.values()]
      frames.clear()
      for (const fn of ready) fn(now())
    }
    const [, x, y] = /translate3d\((-?\d+)px,(-?\d+)px/.exec(wrap.style.transform)
    return { x: +x, y: +y }
  }
  const point = (x,y) => events.get('pointermove')({ clientX: x, clientY: y, target: {} })
  const start = run(100)
  point(54, 78)
  const left = run(680)
  assert.ok(start.x - left.x > 200 && left.y < -70)
  point(400, 172)
  const right = run(700)
  assert.ok(right.x - left.x > 220 && right.y > -14)
  events.get('input')({ target: { closest: () => card } })
  point(60, 68)
  assert.deepEqual(run(400), { x: right.x, y: 0 })
  assert.equal(wrap.dataset.action, 'typing')
  motion.matches = true
  point(54, 78)
  assert.deepEqual(run(900), { x: right.x, y: 0 })
})

test('the whale clears the live queue and restores its hit area when the dock disappears', () => {
  const { api, document, frames, advance, now } = client({ perfMode: 'eco' })
  const make = document.createElement
  let stage, wrap, dock = null, top = 174
  document.createElement = () => ({
    ...make(), style: {}, append() {},
    appendChild(el) {
      if (el.className === 'dsh-co-whale-wrap') { stage = this; wrap = el }
    },
  })
  const stack = { querySelector: s => s === '[data-queue-dock]' ? dock : null }
  const card = {
    ...make(), getClientRects: () => [{}],
    closest: s => s.includes('_composerStack') ? stack : null,
    getBoundingClientRect: () => ({ top: 210, left: 20, right: 440, width: 420, height: 80 }),
  }
  document.querySelectorAll = s => s === '[data-composer-card]' ? [card] : []
  const sync = () => api.setPref('petSkin', 'deepseek')
  const resize = y => {
    top = y
    advance(400)
    const ready = [...frames.values()]
    frames.clear()
    for (const fn of ready) fn(now())
  }
  sync()
  assert.equal(stage.style.top, '148px')
  dock = { getBoundingClientRect: () => ({ top, left: 30, right: 430, width: 400, height: 210 - top }) }
  sync()
  assert.equal(stage.hasAttribute('data-co-queue'), true)
  assert.equal(stage.style.top, '106px')
  wrap.onpointerdown({ button: 0, isPrimary: true, preventDefault() { assert.fail('blocked the queue') } })
  resize(120)
  assert.equal(stage.style.top, '52px')
  resize(60)
  assert.equal(stage.style.visibility, 'hidden')
  resize(210)
  assert.equal(stage.style.visibility, 'visible')
  assert.equal(stage.hasAttribute('data-co-queue'), false)
  resize(174)
  assert.equal(stage.hasAttribute('data-co-queue'), true)
  dock = null
  sync()
  assert.equal(stage.hasAttribute('data-co-queue'), false)
  assert.equal(stage.style.top, '148px')
})

test('whale plays dedicated tool-call animation and says 吃的好饱 only when turn cost > 2 RMB', () => {
  const { api, document, frames, advance, now, taskWatcher } = client({ perfMode: 'eco' })
  assert.equal(typeof taskWatcher, 'function')
  const make = document.createElement
  let wrap, bubble, sign
  document.createElement = tag => {
    const classes = new Set()
    const el = {
      ...make(),
      tagName: tag,
      style: {},
      textContent: '',
      classList: {
        add: c => classes.add(c),
        remove: c => classes.delete(c),
        contains: c => classes.has(c),
      },
      append(...children) {
        for (const ch of children) {
          if (ch.className === 'dsh-co-whale-bubble') bubble = ch
          else if (ch.tagName === 'span') sign = ch
        }
      },
      appendChild(el2) { if (el2.className === 'dsh-co-whale-wrap') wrap = el2 },
    }
    return el
  }
  const card = {
    ...make(), getClientRects: () => [{}],
    getBoundingClientRect: () => ({ top: 210, left: 20, width: 420, height: 80 }),
  }
  document.querySelectorAll = s => s === '[data-composer-card]' ? [card] : []
  api.setPref('petSkin', 'deepseek')
  function run(ms) {
    for (let i = 0; i < ms; i += 16) {
      advance(16)
      const ready = [...frames.values()]
      frames.clear()
      for (const fn of ready) fn(now())
    }
  }
  const emitProjection = (sessionId, state) => taskWatcher({ sessionId, useProjection: () => state })

  run(100)
  // Turn starts
  emitProjection('s1', { seq: 1, phase: 'running', turnCost: 0, activeTools: 0, toolBurstSeq: 0, lastToolBurstAt: 0 })
  run(64)

  // First tool call in session -> triggers dedicated tool-call action
  emitProjection('s1', { seq: 2, phase: 'running', turnCost: 0.5, activeTools: 1, toolBurstSeq: 2, lastToolBurstAt: 1000 })
  run(120)
  assert.equal(wrap.dataset.action, 'tool-call')
  assert.equal(sign.textContent, '⚙')

  // Let the 4.2s tool burst finish
  run(4500)
  assert.notEqual(wrap.dataset.action, 'tool-call')

  // Restoring the same projection after reconnecting must not replay the burst.
  emitProjection('s1', null)
  emitProjection('s1', { seq: 2, phase: 'running', turnCost: 0.5, activeTools: 1, toolBurstSeq: 2, lastToolBurstAt: 1000 })
  run(160)
  assert.notEqual(wrap.dataset.action, 'tool-call')

  // Subsequent tool call within 30 min (toolBurstSeq unchanged) does NOT re-trigger tool-call action
  emitProjection('s1', { seq: 3, phase: 'running', turnCost: 2.0, activeTools: 1, toolBurstSeq: 2, lastToolBurstAt: 1000 })
  run(160)
  assert.notEqual(wrap.dataset.action, 'tool-call')

  // Turn ends at exact 2.00 RMB -> does NOT say 吃的好饱
  emitProjection('s1', { seq: 4, phase: 'completed', turnCost: 2.0, activeTools: 0, toolBurstSeq: 2, lastToolBurstAt: 1000 })
  run(120)
  assert.notEqual(bubble.textContent, '吃的好饱')

  // Next turn spends 2.15 RMB (> 2) -> says 吃的好饱 once
  emitProjection('s1', { seq: 5, phase: 'running', turnCost: 0, activeTools: 0, toolBurstSeq: 2, lastToolBurstAt: 1000 })
  run(64)
  emitProjection('s1', { seq: 6, phase: 'completed', turnCost: 2.15, activeTools: 0, toolBurstSeq: 2, lastToolBurstAt: 1000 })
  run(120)
  assert.equal(bubble.textContent, '吃的好饱')
  assert.equal(bubble.classList.contains('is-visible'), true)
  run(3000)
  emitProjection('s1', { seq: 6, phase: 'completed', turnCost: 2.15, activeTools: 0, toolBurstSeq: 2, lastToolBurstAt: 1000 })
  run(120)
  assert.equal(bubble.classList.contains('is-visible'), false)

  // Another session can animate, but its animation must stay in that session.
  emitProjection('s2', { seq: 1, phase: 'running', toolBurstSeq: 0 })
  emitProjection('s2', { seq: 2, phase: 'running', toolBurstSeq: 2 })
  run(120)
  assert.equal(wrap.dataset.action, 'tool-call')
  emitProjection('s1', { seq: 7, phase: 'running', toolBurstSeq: 2 })
  run(120)
  assert.notEqual(wrap.dataset.action, 'tool-call')
})

test('repeated taps while working can trigger 生气了不干了 at most once per conversation', () => {
  const { api, document, frames, advance, now, taskWatcher } = client({ perfMode: 'eco' })
  const make = document.createElement
  let wrap, bubble, sign
  document.createElement = tag => {
    const classes = new Set()
    const el = {
      ...make(),
      tagName: tag,
      style: {},
      textContent: '',
      setPointerCapture() {},
      getBoundingClientRect: () => ({ top: 148, left: 32, bottom: 210, width: 396, height: 62 }),
      classList: {
        add: c => classes.add(c),
        remove: c => classes.delete(c),
        contains: c => classes.has(c),
      },
      append(...children) {
        for (const ch of children) {
          if (ch.className === 'dsh-co-whale-bubble') bubble = ch
          else if (ch.tagName === 'span') sign = ch
        }
      },
      appendChild(el2) { if (el2.className === 'dsh-co-whale-wrap') wrap = el2 },
    }
    return el
  }
  const card = {
    ...make(), getClientRects: () => [{}],
    getBoundingClientRect: () => ({ top: 210, left: 20, width: 420, height: 80 }),
  }
  document.querySelectorAll = s => s === '[data-composer-card]' ? [card] : []
  api.setPref('petSkin', 'deepseek')
  function run(ms) {
    for (let i = 0; i < ms; i += 16) {
      advance(16)
      const ready = [...frames.values()]
      frames.clear()
      for (const fn of ready) fn(now())
    }
  }
  function tap() {
    const ev = { pointerId: 1, button: 0, isPrimary: true, clientX: 100, clientY: 180, timeStamp: now(), preventDefault() {}, stopPropagation() {} }
    wrap.onpointerdown(ev)
    wrap.onpointerup({ ...ev, type: 'pointerup' })
  }
  const emitProjection = (sessionId, state) => taskWatcher({ sessionId, useProjection: () => state })

  const origRandom = Math.random
  try {
    Math.random = () => 0.05 // below 12% threshold on tap 6, so deterministic in test
    run(100)

    // Idle taps (not working) never trigger strike
    for (let i = 0; i < 8; i++) { tap(); run(80) }
    assert.notEqual(bubble.textContent, '生气了不干了')

    // Start working in session s1
    emitProjection('s1', { seq: 1, phase: 'running', turnCost: 0, activeTools: 0, toolBurstSeq: 0, lastToolBurstAt: 0 })
    run(360)

    // First 5 taps while working must NOT trigger
    for (let i = 0; i < 5; i++) { tap(); run(80) }
    assert.notEqual(bubble.textContent, '生气了不干了')
    assert.notEqual(wrap.dataset.action, 'strike')

    // High roll (0.9) on 6th tap still doesn't trigger (low probability)
    Math.random = () => 0.9
    tap(); run(80)
    assert.notEqual(bubble.textContent, '生气了不干了')

    // Low roll (0.05) on 7th tap triggers 生气了不干了
    Math.random = () => 0.05
    tap(); run(80)
    assert.equal(bubble.textContent, '生气了不干了')
    assert.equal(wrap.dataset.action, 'strike')
    assert.equal(sign.textContent, '💢')

    // Wait for strike to end and bubble to hide, then spam taps again in same session s1 -> must NOT re-trigger
    run(4200)
    bubble.textContent = ''
    for (let i = 0; i < 10; i++) { tap(); run(80) }
    assert.notEqual(bubble.textContent, '生气了不干了')

    // Switch to a new conversation s2 while working -> can trigger once again
    emitProjection('s2', { seq: 1, phase: 'running', turnCost: 0, activeTools: 0, toolBurstSeq: 0, lastToolBurstAt: 0 })
    run(360)
    for (let i = 0; i < 6; i++) { tap(); run(80) }
    assert.equal(bubble.textContent, '生气了不干了')
    assert.equal(wrap.dataset.action, 'strike')
  } finally {
    Math.random = origRandom
  }
})

test('extra whale scenarios: dizzy on repeated drags, long-run cheer, and stopped comfort', () => {
  const { api, document, frames, advance, now, taskWatcher } = client({ perfMode: 'eco' })
  const make = document.createElement
  let wrap, bubble, sign
  document.createElement = tag => {
    const classes = new Set()
    const el = {
      ...make(),
      tagName: tag,
      style: {},
      textContent: '',
      setPointerCapture() {},
      getBoundingClientRect: () => ({ top: 148, left: 32, bottom: 210, width: 396, height: 62 }),
      classList: {
        add: c => classes.add(c),
        remove: c => classes.delete(c),
        contains: c => classes.has(c),
      },
      append(...children) {
        for (const ch of children) {
          if (ch.className === 'dsh-co-whale-bubble') bubble = ch
          else if (ch.tagName === 'span') sign = ch
        }
      },
      appendChild(el2) { if (el2.className === 'dsh-co-whale-wrap') wrap = el2 },
    }
    return el
  }
  const card = {
    ...make(), getClientRects: () => [{}],
    getBoundingClientRect: () => ({ top: 210, left: 20, width: 420, height: 80 }),
  }
  document.querySelectorAll = s => s === '[data-composer-card]' ? [card] : []
  api.setPref('petSkin', 'deepseek')
  function run(ms) {
    for (let i = 0; i < ms; i += 16) {
      advance(16)
      const ready = [...frames.values()]
      frames.clear()
      for (const fn of ready) fn(now())
    }
  }
  function dragRelease() {
    const t = now()
    wrap.onpointerdown({ pointerId: 2, button: 0, isPrimary: true, clientX: 120, clientY: 180, timeStamp: t, preventDefault() {}, stopPropagation() {} })
    wrap.onpointermove({ pointerId: 2, clientX: 180, clientY: 150, timeStamp: t + 20 })
    wrap.onpointerup({ pointerId: 2, type: 'pointerup', clientX: 180, clientY: 150, timeStamp: t + 40 })
  }
  const emitProjection = (sessionId, state) => taskWatcher({ sessionId, useProjection: () => state })

  const origRandom = Math.random
  try {
    Math.random = () => 0.05
    run(100)
    emitProjection('s3', { seq: 1, phase: 'completed', turnCost: 0, activeTools: 0, toolBurstSeq: 0, lastToolBurstAt: 0 })
    run(64)

    // 4 repeated drags trigger dizzy once
    for (let i = 0; i < 4; i++) { dragRelease(); run(500) }
    assert.equal(bubble.textContent, '晕了晕了别甩了')
    assert.equal(wrap.dataset.action, 'dizzy')
    assert.equal(sign.textContent, '@')

    // Stopped task offers comfort once per conversation
    emitProjection('s3', { seq: 2, phase: 'running', turnCost: 0, activeTools: 0, toolBurstSeq: 0, lastToolBurstAt: 0 })
    run(100)
    emitProjection('s3', { seq: 3, phase: 'stopped', turnCost: 0.4, activeTools: 0, toolBurstSeq: 0, lastToolBurstAt: 0 })
    run(120)
    assert.equal(bubble.textContent, '先歇会儿？')

    // Long-running completed task (>90s) triggers hardcore cheer
    emitProjection('s4', { seq: 1, phase: 'running', turnCost: 0, activeTools: 0, toolBurstSeq: 0, lastToolBurstAt: 0 })
    advance(95000)
    emitProjection('s4', { seq: 2, phase: 'completed', turnCost: 0.8, activeTools: 0, toolBurstSeq: 0, lastToolBurstAt: 0 })
    run(120)
    assert.equal(bubble.textContent, '呼，可算干完了')
  } finally {
    Math.random = origRandom
  }
})

test('reachable sleepy-wake (even after pointer approach), fast-type, welcome-back, and skin-flex', () => {
  const { api, document, events, frames, advance, now, taskWatcher } = client({ perfMode: 'eco' })
  const make = document.createElement
  let wrap, bubble, sign
  document.createElement = tag => {
    const classes = new Set()
    const el = {
      ...make(),
      tagName: tag,
      style: {},
      textContent: '',
      setPointerCapture() {},
      getBoundingClientRect: () => ({ top: 148, left: 32, bottom: 210, width: 396, height: 62 }),
      classList: {
        add: c => classes.add(c),
        remove: c => classes.delete(c),
        contains: c => classes.has(c),
      },
      append(...children) {
        for (const ch of children) {
          if (ch.className === 'dsh-co-whale-bubble') bubble = ch
          else if (ch.tagName === 'span') sign = ch
        }
      },
      appendChild(el2) { if (el2.className === 'dsh-co-whale-wrap') wrap = el2 },
    }
    return el
  }
  const card = {
    ...make(), getClientRects: () => [{}],
    getBoundingClientRect: () => ({ top: 210, left: 20, width: 420, height: 80 }),
  }
  document.querySelectorAll = s => s === '[data-composer-card]' ? [card] : []
  api.setPref('petSkin', 'deepseek')
  function run(ms) {
    for (let i = 0; i < ms; i += 16) {
      advance(16)
      const ready = [...frames.values()]
      frames.clear()
      for (const fn of ready) fn(now())
    }
  }
  const emitProjection = (sessionId, state) => taskWatcher({ sessionId, useProjection: () => state })

  const origRandom = Math.random
  try {
    Math.random = () => 0.05
    emitProjection('s5', { seq: 1, phase: 'completed', turnCost: 0, activeTools: 0, toolBurstSeq: 0, lastToolBurstAt: 0 })

    // Let whale finish its first swim with a normal rest and fall asleep (sign === 'z')
    Math.random = () => 0.8
    for (let i = 0; i < 40 && sign.textContent !== 'z'; i++) run(120)
    assert.equal(sign.textContent, 'z')
    Math.random = () => 0.05
    // Approach with mouse first (which wakes `near=true` on next frame) then tap within grace window
    events.get('pointermove')({ clientX: 350, clientY: 170, target: {} })
    run(120)
    const t = now()
    wrap.onpointerdown({ pointerId: 3, button: 0, isPrimary: true, clientX: 350, clientY: 170, timeStamp: t, preventDefault() {}, stopPropagation() {} })
    wrap.onpointerup({ pointerId: 3, type: 'pointerup', clientX: 350, clientY: 170, timeStamp: t + 10 })
    run(80)
    assert.equal(bubble.textContent, '刚睡着啊…')

    // Fast typing burst (>=28 input events within 6s)
    for (let i = 0; i < 28; i++) {
      events.get('input')({ target: { closest: () => card } })
      advance(50)
    }
    run(100)
    assert.equal(bubble.textContent, '打这么多字呀')

    // Skin change flex
    api.setPref('petSkin', 'aurora')
    run(100)
    assert.equal(bubble.textContent, '换新衣服啦')

    // Welcome back after 10+ minutes hidden
    document.hidden = true
    events.get('visibilitychange')()
    advance(11 * 60 * 1000)
    document.hidden = false
    events.get('visibilitychange')()
    run(100)
    assert.equal(bubble.textContent, '回来啦')
  } finally {
    Math.random = origRandom
  }
})

test('whale can playfully bite the cursor after chasing and catching up to it', () => {
  const { api, document, events, frames, advance, now } = client({ perfMode: 'eco' })
  const make = document.createElement
  let wrap, bubble
  document.createElement = tag => {
    const classes = new Set()
    const el = {
      ...make(),
      tagName: tag,
      style: {},
      textContent: '',
      classList: {
        add: c => classes.add(c),
        remove: c => classes.delete(c),
        contains: c => classes.has(c),
      },
      append(...children) {
        for (const ch of children) {
          if (ch.className === 'dsh-co-whale-bubble') bubble = ch
        }
      },
      appendChild(el2) { if (el2.className === 'dsh-co-whale-wrap') wrap = el2 },
    }
    return el
  }
  const card = {
    ...make(), getClientRects: () => [{}],
    getBoundingClientRect: () => ({ top: 210, left: 20, width: 420, height: 80 }),
  }
  document.querySelectorAll = s => s === '[data-composer-card]' ? [card] : []
  api.setPref('petSkin', 'deepseek')
  function run(ms) {
    for (let i = 0; i < ms; i += 16) {
      advance(16)
      const ready = [...frames.values()]
      frames.clear()
      for (const fn of ready) fn(now())
    }
  }
  const origRandom = Math.random
  try {
    Math.random = () => 0.05
    run(100)
    // Put cursor far to the left so the whale actively chases across and catches up
    events.get('pointermove')({ clientX: 60, clientY: 168, target: {} })
    let bit = false
    for (let i = 0; i < 60; i++) {
      run(32)
      if (wrap.dataset.action === 'bite') { bit = true; break }
    }
    assert.equal(bit, true)
    assert.ok(['咬住啦', '啊呜', '抓到你了'].includes(bubble.textContent))
    // Moving away breaks the bite without waiting for the animation to finish.
    events.get('pointermove')({ clientX: 400, clientY: 152, target: {} })
    run(120)
    assert.equal(wrap.dataset.action, 'watch')
  } finally {
    Math.random = origRandom
  }
})
