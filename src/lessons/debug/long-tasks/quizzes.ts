/**
 * Quiz code and answers: language-neutral. Each was run three times in headless Edge with scripts/check-web.mjs
 * (served over http://localhost); answers are the logged output without the `log · ` prefix, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `<script>
  const work = (ms) => {
    const end = performance.now() + ms
    while (performance.now() < end) {}
  }
  let n = 0
  new PerformanceObserver((list) => {
    n += list.getEntries().length
  }).observe({ type: 'longtask' })

  setTimeout(() => {
    work(40)
    work(40)
  }, 100)
  setTimeout(() => work(40), 300)
  setTimeout(() => work(40), 310)

  setTimeout(() => {
    console.log('long tasks:', n)
    done()
  }, 800)
</script>`,
    answer: 'long tasks: 1',
  },
  {
    code: `<script>
  const work = (ms) => {
    const end = performance.now() + ms
    while (performance.now() < end) {}
  }
  let n = 0
  new PerformanceObserver((list) => {
    n += list.getEntries().length
  }).observe({ type: 'longtask' })

  // "Returns a promise, so it can't block."
  const processAll = (list) => new Promise((ok) => {
    for (const item of list) work(1)
    ok(list.length)
  })

  setTimeout(async () => {
    const t = performance.now()
    setTimeout(() => {
      const late = performance.now() - t > 250
      console.log('click late:', late)
    })
    await processAll(new Array(300).fill(0))
    setTimeout(() => {
      console.log('long tasks:', n)
      done()
    }, 200)
  }, 100)
</script>`,
    answer: 'click late: true · long tasks: 1',
  },
  {
    code: `<script>
  const work = (ms) => {
    const end = performance.now() + ms
    while (performance.now() < end) {}
  }
  let n = 0
  new PerformanceObserver((list) => {
    n += list.getEntries().length
  }).observe({ type: 'longtask' })
  const wait = (ms) =>
    new Promise((ok) => setTimeout(ok, ms))

  async function run(name, yieldNow) {
    await wait(100)
    n = 0
    for (let i = 0; i < 10; i++) {
      work(30)
      await yieldNow()
    }
    await wait(200)
    console.log(name, n)
  }

  run('microtask:', () => Promise.resolve())
    .then(() => run('timer:', () => wait(0)))
    .then(() => done())
</script>`,
    answer: 'microtask: 1 · timer: 0',
  },
]
