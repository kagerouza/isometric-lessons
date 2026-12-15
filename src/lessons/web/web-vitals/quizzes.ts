/**
 * Quiz code and answers: language-neutral. Each was run three times in headless Edge with scripts/check-web.mjs
 * (served over http://localhost); answers are the logged output without the `log · ` prefix, lines joined with " · ".
 * Times are bucketed in the code itself, so the output is the same on every run.
 */
export const quizzes = [
  {
    code: `<button onclick="like()">like</button>
<p id="count">0</p>
<script>
  const busy = (ms) => {
    const end = performance.now() + ms
    while (performance.now() < end) {}
  }
  const like = () => {
    count.textContent = 1
    requestAnimationFrame(() =>
      setTimeout(() => busy(250)))
  }
  setTimeout(async () => {
    const t0 = performance.now()
    document.querySelector('button').click()
    await new Promise(requestAnimationFrame)
    const gap = performance.now() - t0
    console.log(gap < 200 ? '< 200 ms' : '> 200 ms')
    done()
  }, 500)
</script>`,
    answer: '< 200 ms',
  },
  {
    code: `<div id="a" style="height: 300px">a</div>
<div id="b" style="height: 300px">b</div>
<script>
  let cls = 0
  new PerformanceObserver((list) => {
    for (const e of list.getEntries())
      cls += e.value
  }).observe({ type: 'layout-shift' })
  const wait = (ms) =>
    new Promise((r) => setTimeout(r, ms))
  ;(async () => {
    await wait(300)
    a.style.transform = 'translateY(150px)'
    await wait(300)
    console.log('transform:', cls.toFixed(2))
    a.style.marginTop = '150px'
    await wait(300)
    console.log('margin:', cls > 0.1)
    done()
  })()
</script>`,
    answer: 'transform: 0.00 · margin: true',
  },
  {
    code: `<h1 style="font-size: 80px">Headline</h1>
<script>
  let n = 0
  new PerformanceObserver((list) => {
    for (const e of list.getEntries()) {
      n++
      console.log('LCP', e.element.tagName)
    }
  }).observe({ type: 'largest-contentful-paint',
    buffered: true })
  setTimeout(() => {
    document.body.insertAdjacentHTML('beforeend',
      '<p>a later, smaller paragraph</p>')
  }, 500)
  setTimeout(() => {
    console.log('entries:', n)
    done()
  }, 1000)
</script>`,
    answer: 'LCP H1 · entries: 1',
  },
]
