/**
 * Quiz code and answers: language-neutral. Each was run in headless Edge with scripts/check-css.mjs --trace
 * (800 × 600, default 8 px body margin) at least three times. Everything between the marks is synchronous, so
 * the logs and forced layouts were identical on every run; answers state only those.
 */
export const quizzes = [
  {
    code: `<style>
  .box { width: 80px; height: 80px; }
</style>
<div class="box"></div>
<script>
  const box = document.querySelector('.box')
  document.body.offsetWidth // first layout
  performance.mark('start')
  // no will-change this time
  for (let x = 10; x <= 30; x += 10) {
    box.style.transform = \`translateX(\${x}px)\`
    console.log(box.offsetLeft)
  }
  performance.mark('end')
</script>`,
    answer: '8, 8, 8, and 1 forced layout (the first read only)',
    flags: ['--trace'],
  },
  {
    code: `<style>
  .box {
    position: relative; left: 0;
    width: 80px; height: 80px; background: teal;
    will-change: transform;
  }
</style>
<div class="box"></div>
<script>
  const box = document.querySelector('.box')
  document.body.offsetWidth // first layout
  performance.mark('start')
  for (let x = 10; x <= 30; x += 10) {
    box.style.left = x + 'px'
    console.log(box.offsetLeft)
  }
  performance.mark('end')
</script>`,
    answer: '18, 28, 38, and 3 forced layouts',
    flags: ['--trace'],
  },
  {
    code: `<style>
  .box {
    width: 80px; height: 80px; background: teal;
    will-change: transform;
  }
</style>
<div class="box"></div>
<script>
  const box = document.querySelector('.box')
  document.body.offsetWidth // first layout
  performance.mark('start')
  box.style.transform = 'translateX(50px)'
  console.log('offsetLeft', box.offsetLeft)
  const r = box.getBoundingClientRect()
  console.log('rect.left', r.left)
  performance.mark('end')
</script>`,
    answer: 'offsetLeft 8, rect.left 58, and no forced layout',
    flags: ['--trace'],
  },
]
