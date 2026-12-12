/**
 * Quiz code and answers: language-neutral. Each was run in headless Edge with scripts/check-css.mjs
 * (800 × 600, default 8 px body margin); answers are the logged output, verbatim.
 */
export const quizzes = [
  {
    code: `<style>
  div { width: 200px; height: 80px; }
  .card { transform: scale(1); }
  .badge {
    position: relative; top: 40px;
    z-index: 100;
  }
  .bar { position: relative; z-index: 1; }
</style>
<div class="card">
  <div class="badge">badge</div>
</div>
<div class="bar">bar</div>
<script>
  // (50, 100): badge and bar overlap here
  console.log(document.elementFromPoint(50, 100).className)
</script>`,
    answer: 'bar',
  },
  {
    code: `<style>
  .box {
    position: relative;
    width: 200px; height: 100px; background: tan;
  }
  .shadow {
    position: absolute; inset: 20px;
    z-index: -1; background: gray;
  }
</style>
<div class="box"><div class="shadow"></div></div>
<script>
  const box = document.querySelector('.box')
  const at = () => document.elementFromPoint(60, 60)
  console.log(at().className)
  box.style.zIndex = '0'
  console.log(at().className)
</script>`,
    answer: 'box, then shadow',
  },
  {
    code: `<style>
  .a, .b { width: 200px; height: 80px; }
  .a { z-index: 10; background: tan; }
  .b { margin-top: -40px; background: gray; }
  .row { display: flex; flex-direction: column; }
</style>
<div class="a">a</div>
<div class="b">b</div>
<script>
  const at = () => document.elementFromPoint(50, 60)
  console.log(at().className)
  const row = document.createElement('div')
  row.className = 'row'
  row.append(...document.querySelectorAll('.a, .b'))
  document.body.prepend(row)
  console.log(at().className)
</script>`,
    answer: 'b, then a',
  },
]
