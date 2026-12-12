/**
 * Quiz code and answers: language-neutral. Each was run in headless Edge with scripts/check-css.mjs
 * (800 × 600, default 8 px body margin); answers are the logged output, verbatim.
 */
export const quizzes = [
  {
    code: `<style>
  .box { contain: size; width: 200px; }
  .box p { height: 120px; margin: 0; }
</style>
<div class="box"><p></p></div>
<script>
  const box = document.querySelector('.box')
  console.log(box.offsetHeight)
  box.style.containIntrinsicSize = '200px 50px'
  console.log(box.offsetHeight)
</script>`,
    answer: '0, then 50',
  },
  {
    code: `<style>
  .card { width: 200px; height: 100px; }
  .tip {
    position: absolute; top: 120px; left: 20px;
    width: 100px; height: 40px;
  }
</style>
<div class="card"><div class="tip"></div></div>
<script>
  const card = document.querySelector('.card')
  const tip = document.querySelector('.tip')
  const show = () => console.log(
    tip.getBoundingClientRect().top,
    document.elementFromPoint(50, 140) === tip)
  show()
  card.style.contain = 'paint'
  show()
</script>`,
    answer: '120 true, then 128 false',
  },
  {
    code: `<style>
  .s { width: 200px; height: 50px; }
  .s p { height: 150px; margin: 0; }
</style>
<div class="s"><p></p></div>
<script>
  const s = document.querySelector('.s')
  const hit = () => document.elementFromPoint(20, 100)
  console.log(hit().tagName)
  s.style.contentVisibility = 'auto'
  console.log(hit().tagName)
</script>`,
    answer: 'P, then BODY',
  },
]
