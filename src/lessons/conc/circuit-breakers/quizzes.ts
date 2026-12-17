/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-pg.mjs (Node 26.15), three times with identical
 * output; answers are stdout, lines joined with " · ". The clocks and APIs are simulated, as in the lesson.
 */
export const quizzes = [
  {
    code: `let calls = 0
// A healthy API: one call in four fails.
async function api() {
  calls++
  if (calls % 4 === 0) throw new Error('blip')
  return 'ok'
}

function breaker(fn, limit = 3) {
  let fails = 0
  return async () => {
    if (fails >= limit) return 'fast'
    try {
      return await fn()
    } catch {
      fails++
      return 'fail'
    }
  }
}

const call = breaker(api)
;(async () => {
  const out = []
  for (let i = 0; i < 14; i++)
    out.push(await call())
  console.log(out.join(' '))
})()`,
    answer: 'ok ok ok fail ok ok ok fail ok ok ok fail fast fast',
  },
  {
    code: `let now = 0
let reached = 0
// This API never comes back.
async function down() {
  reached++
  throw new Error('down')
}

function breaker(fn, limit, cooldown) {
  let state = 'closed', fails = 0, openedAt = 0
  return async () => {
    if (state === 'open') {
      if (now - openedAt < cooldown) return 'fast'
      state = 'half-open'
    }
    try {
      await fn()
      state = 'closed'
      fails = 0
    } catch {
      fails++
      if (state === 'half-open' || fails >= limit) {
        state = 'open'
        openedAt = now
      }
    }
  }
}

const call = breaker(down, 2, 30)
;(async () => {
  for (now = 0; now <= 100; now += 10) await call()
  console.log('calls: 11, reached:', reached)
})()`,
    answer: 'calls: 11, reached: 5',
  },
  {
    code: `let now = 0
let reached = 0
async function charge() {
  reached++
  await null // the request is in flight
  throw new Error('down')
}

function breaker(fn, limit = 1, cooldown = 30) {
  let state = 'closed', fails = 0, openedAt = 0
  return async () => {
    if (state === 'open') {
      if (now - openedAt < cooldown) return 'fast'
      state = 'half-open'
    }
    try {
      await fn()
      state = 'closed'
      fails = 0
      return 'ok'
    } catch {
      fails++
      if (state === 'half-open' || fails >= limit) {
        state = 'open'
        openedAt = now
      }
      return 'fail'
    }
  }
}

const call = breaker(charge)
;(async () => {
  await call() // t = 0: fails, the breaker opens
  now = 30 // the cooldown is over
  const five = [1, 2, 3, 4, 5].map(() => call())
  console.log(...(await Promise.all(five)))
  console.log('reached:', reached)
})()`,
    answer: 'fail fail fail fail fail · reached: 6',
  },
]
