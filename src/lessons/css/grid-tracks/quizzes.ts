/**
 * Quiz code and answers: language-neutral. Each was run in headless Edge with scripts/check-css.mjs
 * (800 × 600, default 8 px body margin); answers are the logged output, verbatim.
 */
export const quizzes = [
  {
    code: `<style>
  .grid {
    display: grid; width: 500px; gap: 10px;
    grid-template-columns: 200px 1fr 1fr;
  }
</style>
<div class="grid">
  <div>a</div><div>b</div><div>c</div>
</div>
<script>
  const els = document.querySelectorAll('.grid > div')
  console.log([...els].map((el) =>
    el.getBoundingClientRect().width).join(' '))
</script>`,
    answer: '200 140 140',
  },
  {
    code: `<style>
  .grid {
    display: grid; width: 400px;
    grid-template-columns: 1fr 1fr;
  }
  .wide { width: 300px; height: 20px; }
</style>
<div class="grid">
  <div><div class="wide"></div></div>
  <div>b</div>
</div>
<script>
  const g = document.querySelector('.grid')
  const tracks = () => [...g.children].map((el) =>
    el.getBoundingClientRect().width).join(' ')
  console.log(tracks())
  g.style.gridTemplateColumns =
    'minmax(0, 1fr) minmax(0, 1fr)'
  console.log(tracks())
</script>`,
    answer: '300 100, then 200 200',
  },
  {
    code: `<style>
  .grid {
    display: grid; width: 700px;
    grid-template-columns: 100px 250px 350px;
    grid-auto-rows: 50px;
    grid-auto-flow: dense;
  }
  .w { grid-column: span 2; }
</style>
<div class="grid">
  <div>a</div><div>b</div><div>c</div>
  <div>d</div><div>e</div>
  <div class="w">w</div><div class="f">f</div>
</div>
<script>
  const g = document.querySelector('.grid')
  const o = g.getBoundingClientRect()
  const at = (s) => {
    const r = document.querySelector(s)
      .getBoundingClientRect()
    return \`\${r.x - o.x},\${r.y - o.y}\`
  }
  console.log('w at', at('.w'), '· f at', at('.f'))
</script>`,
    answer: 'w at 0,100 · f at 350,50',
  },
]
