/**
 * Quiz code and answers: language-neutral. Each was run in headless Edge with scripts/check-css.mjs (800 × 600,
 * default 8 px body margin) at least five times; the logged order was identical on every run. Quiz 2 runs with
 * --trace: its forced layout was the same every time, while the other trace counts varied (Layout ×2 to ×4),
 * so the answer states only the logs and the forced layout.
 */
export const quizzes = [
  {
    code: `<script>
  const log = (s) => console.log(s)
  requestAnimationFrame(() => {
    log('A')
    setTimeout(() => log('timeout'), 0)
    requestAnimationFrame(() => {
      log('C')
      done()
    })
  })
  requestAnimationFrame(() => log('B'))
</script>`,
    answer: 'A, B, timeout, C',
  },
  {
    code: `<style>
  .box { width: 100px; height: 40px; }
</style>
<div class="box"></div>
<script>
  const box = document.querySelector('.box')
  requestAnimationFrame(() => {
    performance.mark('start')
    box.style.width = '200px'
    console.log('read', box.offsetWidth)
    box.style.width = '300px'
    requestAnimationFrame(() => {
      console.log('next frame', box.offsetWidth)
      performance.mark('end')
      done()
    })
  })
</script>`,
    answer: 'read 200, next frame 300, and 1 forced layout: the read inside the callback',
    flags: ['--trace'],
  },
  {
    code: `<style>
  .box { width: 100px; height: 40px; }
</style>
<div class="box"></div>
<script>
  const box = document.querySelector('.box')
  const log = (s) => console.log(s)
  new ResizeObserver(() => log('after layout'))
    .observe(box)
  requestAnimationFrame(async () => {
    log('rAF 1 start')
    await null
    log('rAF 1 after await')
  })
  requestAnimationFrame(() => log('rAF 2'))
</script>`,
    answer: 'rAF 1 start, rAF 1 after await, rAF 2, after layout',
  },
]
