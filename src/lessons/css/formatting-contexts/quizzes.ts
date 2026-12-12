/**
 * Quiz code and answers: language-neutral. Each was run in headless Edge with scripts/check-css.mjs
 * (800 × 600); answers are the logged output, verbatim.
 */
export const quizzes = [
  {
    code: `<style>
  body { margin: 0; }
  .float { float: left; width: 80px; height: 80px; }
</style>
<div class="box"><div class="float"></div></div>
<script>
  const box = document.querySelector('.box')
  console.log('height:', box.offsetHeight)
  box.style.overflow = 'hidden'
  console.log('height:', box.offsetHeight)
</script>`,
    answer: 'height: 0, then height: 80',
  },
  {
    code: `<style>
  body { margin: 0; }
  .a, .b { display: flow-root; height: 40px; }
  .a { margin-bottom: 30px; }
  .b { margin-top: 20px; }
</style>
<div class="a"></div>
<div class="b"></div>
<script>
  const b = document.querySelector('.b')
  const gap = b.getBoundingClientRect().top - 40
  console.log('gap:', gap)
</script>`,
    answer: 'gap: 30',
  },
  {
    code: `<style>
  span { width: 100px; height: 20px; }
</style>
<div><span></span></div>
<script>
  const span = document.querySelector('span')
  const w = () => span.getBoundingClientRect().width
  console.log('width:', w())
  span.style.display = 'inline-block'
  console.log('width:', w())
</script>`,
    answer: 'width: 0, then width: 100',
  },
]
