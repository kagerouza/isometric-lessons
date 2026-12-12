/**
 * Quiz code and answers: language-neutral. Each was run in headless Edge with scripts/check-css.mjs --trace
 * (800 × 600, default 8 px body margin), at least three times; answers state only the logs and the forced
 * layouts, which were identical on every run.
 */
export const quizzes = [
  {
    code: `<style>
  .bar { height: 20px; background: tomato; }
</style>
<div class="bar"></div>
<div class="bar"></div>
<div class="bar"></div>
<script>
  const bars = document.querySelectorAll('.bar')
  document.body.offsetWidth // first layout
  performance.mark('start')
  // read first, then write: safe?
  for (const bar of bars) {
    const w = bar.offsetWidth
    bar.style.width = w / 2 + 'px'
  }
  performance.mark('end')
</script>`,
    answer: '2 forced layouts',
    flags: ['--trace'],
  },
  {
    code: `<style>
  .bar { height: 20px; background: tomato; }
</style>
<div class="bar"></div>
<div class="bar"></div>
<div class="bar"></div>
<script>
  const bars = document.querySelectorAll('.bar')
  document.body.offsetWidth // first layout
  performance.mark('start')
  for (const bar of bars) {
    bar.style.color = 'white'
    console.log(bar.offsetWidth)
  }
  performance.mark('end')
</script>`,
    answer: '784 three times, and no forced layout',
    flags: ['--trace'],
  },
  {
    code: `<style>
  .bar { height: 20px; background: tomato; }
</style>
<div class="bar"></div>
<div class="bar"></div>
<div class="bar"></div>
<script>
  const bars = document.querySelectorAll('.bar')
  document.body.offsetWidth // first layout
  performance.mark('start')
  for (const bar of bars) {
    bar.style.width = '100px'
    console.log(getComputedStyle(bar).color)
  }
  for (const bar of bars) {
    bar.style.width = '50px'
    console.log(getComputedStyle(bar).width)
  }
  performance.mark('end')
</script>`,
    answer: 'rgb(0, 0, 0) ×3, then 50px ×3; 3 forced layouts, all in the second loop',
    flags: ['--trace'],
  },
]
