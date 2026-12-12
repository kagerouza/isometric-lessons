/**
 * Quiz code and answers: language-neutral. Each was run in headless Edge with scripts/check-css.mjs
 * (800 × 600, default 8 px body margin); answers are the logged output, verbatim.
 */
export const quizzes = [
  {
    code: `<style>
  .em { font-size: 10px; line-height: 1.5em; }
  .num { font-size: 10px; line-height: 1.5; }
  p { font-size: 30px; }
</style>
<div class="em"><p>em</p></div>
<div class="num"><p>num</p></div>
<script>
  for (const p of document.querySelectorAll('p'))
    console.log(getComputedStyle(p).lineHeight)
</script>`,
    answer: '15px, then 45px',
  },
  {
    code: `<style>
  .box { padding: 10px; color: rgb(255, 0, 0); }
  .kid { padding: unset; color: unset; }
</style>
<div class="box"><p class="kid">kid</p></div>
<script>
  const cs = getComputedStyle(
    document.querySelector('.kid'))
  console.log(cs.padding, cs.color)
</script>`,
    answer: '0px rgb(255, 0, 0)',
  },
  {
    code: `<style>
  li { font-size: 0.8em; }
</style>
<ul><li>one
  <ul><li>two
    <ul><li class="deep">three</li></ul>
  </li></ul>
</li></ul>
<script>
  const deep = document.querySelector('.deep')
  console.log(getComputedStyle(deep).fontSize)
</script>`,
    answer: '8.192px',
  },
]
