/**
 * Quiz code and answers: language-neutral. Each was run in headless Edge with scripts/check-css.mjs
 * (800 × 600); answers are the logged output, verbatim.
 */
export const quizzes = [
  {
    code: `<style>
  .row { display: flex; width: 400px; }
  .a { width: 100px; height: 40px; }
  .b { width: 200px; height: 40px; }
</style>
<div class="row">
  <div class="a"></div>
  <div class="b"></div>
</div>
<script>
  const row = document.querySelector('.row')
  const items = [...row.children]
  const widths = () => items
    .map((el) => el.offsetWidth).join(' ')
  items.forEach((el) => (el.style.flex = '1'))
  console.log('flex 1:', widths())
  items.forEach((el) => (el.style.flex = 'auto'))
  console.log('flex auto:', widths())
</script>`,
    answer: 'flex 1: 200 200, then flex auto: 150 250',
  },
  {
    code: `<style>
  .row { display: flex; width: 300px; }
  .row > div { height: 40px; }
  .a { flex: 0 1 300px; }
  .b { flex: 0 3 100px; }
</style>
<div class="row">
  <div class="a"></div>
  <div class="b"></div>
</div>
<script>
  const row = document.querySelector('.row')
  const [a, b] = row.children
  console.log(a.offsetWidth, b.offsetWidth)
</script>`,
    answer: '250 50',
  },
  {
    code: `<style>
  .row { display: flex; width: 200px; }
  .row > div { flex: 1; height: 40px; }
  .wide { display: inline-block; width: 300px; }
</style>
<div class="row">
  <div class="a"><span class="wide"></span></div>
  <div class="b"></div>
</div>
<script>
  const row = document.querySelector('.row')
  const [a, b] = row.children
  console.log(a.offsetWidth, b.offsetWidth)
  a.style.minWidth = '0'
  console.log(a.offsetWidth, b.offsetWidth)
</script>`,
    answer: '300 0, then 100 100',
  },
]
