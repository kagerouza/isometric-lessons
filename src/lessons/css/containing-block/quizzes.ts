/**
 * Quiz code and answers: language-neutral. Each was run in headless Edge with scripts/check-css.mjs
 * (800 × 600, DPR 1); answers are the logged output, verbatim.
 */
export const quizzes = [
  {
    code: `<style>
  .wrap { margin: 30px; height: 100px; }
  .abs {
    position: absolute; bottom: 0; left: 0;
    width: 50px; height: 50px;
  }
</style>
<div class="wrap"><div class="abs"></div></div>
<script>
  const r = document.querySelector('.abs')
    .getBoundingClientRect()
  console.log(\`\${r.x},\${r.y}\`)
</script>`,
    answer: '0,550',
  },
  {
    code: `<style>
  .card {
    position: relative; width: 200px;
    padding: 20px; border: 10px solid;
  }
  .abs { position: absolute; width: 50%; }
</style>
<div class="card"><div class="abs"></div></div>
<script>
  const abs = document.querySelector('.abs')
  console.log(abs.getBoundingClientRect().width)
</script>`,
    answer: '120',
  },
  {
    code: `<style>
  body { margin: 0; height: 2000px; }
  .wrap { margin-top: 100px; height: 1000px; }
  .bar { position: sticky; top: 0; height: 20px; }
</style>
<div class="wrap"><div class="bar"></div></div>
<script>
  const bar = document.querySelector('.bar')
  const wrap = document.querySelector('.wrap')
  scrollTo(0, 300)
  console.log(bar.getBoundingClientRect().y)
  wrap.style.overflow = 'hidden'
  console.log(bar.getBoundingClientRect().y)
</script>`,
    answer: '0, then -200',
  },
]
