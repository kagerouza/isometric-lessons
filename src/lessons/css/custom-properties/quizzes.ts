/**
 * Quiz code and answers: language-neutral. Each was run in headless Edge with scripts/check-css.mjs
 * (800 × 600, default 8 px body margin); answers are the logged output, verbatim.
 */
export const quizzes = [
  {
    code: `<style>
  :root { --c: 12px; }
  .a { color: var(--missing, blue); }
  .b { color: var(--c, blue); }
</style>
<p class="a">a</p>
<p class="b">b</p>
<script>
  for (const p of document.querySelectorAll('p'))
    console.log(getComputedStyle(p).color)
</script>`,
    answer: 'rgb(0, 0, 255), then rgb(0, 0, 0)',
  },
  {
    code: `<style>
  .box { --w: red; }
  .box p {
    margin-left: 30px;
    margin-left: var(--w);
  }
</style>
<div class="box"><p>p</p></div>
<script>
  const p = document.querySelector('p')
  console.log(getComputedStyle(p).marginLeft)
</script>`,
    answer: '0px',
  },
  {
    code: `<style>
  :root {
    --n: 1;
    --w: calc(var(--n) * 10px);
  }
  .kid { --n: 5; width: var(--w); }
</style>
<div class="kid">kid</div>
<script>
  const kid = document.querySelector('.kid')
  console.log(getComputedStyle(kid).width)
</script>`,
    answer: '10px',
  },
]
