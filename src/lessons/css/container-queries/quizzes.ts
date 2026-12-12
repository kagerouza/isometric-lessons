/**
 * Quiz code and answers: language-neutral. Each was run in headless Edge with scripts/check-css.mjs
 * (800 × 600, default 8 px body margin); answers are the logged output, verbatim.
 */
export const quizzes = [
  {
    code: `<style>
  .side {
    float: left;
    container-type: inline-size;
  }
  .logo { width: 200px; height: 40px; }
</style>
<div class="side">
  <div class="logo"></div>
</div>
<script>
  const side = document.querySelector('.side')
  const r = side.getBoundingClientRect()
  console.log(r.width, r.height)
</script>`,
    answer: '0 40',
  },
  {
    code: `<style>
  .outer {
    container: page / inline-size;
    width: 600px;
  }
  .inner {
    container-type: inline-size;
    width: 200px;
  }
  @container (min-width: 400px) {
    .a { display: flex; }
  }
  @container page (min-width: 400px) {
    .b { display: flex; }
  }
</style>
<div class="outer">
  <div class="inner">
    <div class="a"></div>
    <div class="b"></div>
  </div>
</div>
<script>
  const d = (s) => getComputedStyle(
    document.querySelector(s)).display
  console.log(d('.a'), d('.b'))
</script>`,
    answer: 'block flex',
  },
  {
    code: `<style>
  .card {
    container-type: inline-size;
    box-sizing: border-box;
    width: 440px; padding: 0 20px;
  }
  .bar { width: 10cqi; height: 8px; }
</style>
<div class="card"><div class="bar"></div></div>
<script>
  const card = document.querySelector('.card')
  const bar = document.querySelector('.bar')
  console.log(bar.getBoundingClientRect().width)
  card.style.width = '640px'
  console.log(bar.getBoundingClientRect().width)
</script>`,
    answer: '40, then 60',
  },
]
