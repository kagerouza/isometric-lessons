/**
 * Quiz code and answers: language-neutral. Each was run in headless Edge with scripts/check-css.mjs
 * (800 × 600, default 8 px body margin); answers are the logged output, verbatim.
 */
export const quizzes = [
  {
    code: `<style>
  .tag {
    box-sizing: border-box; width: 30px;
    padding: 0 20px; border: 2px solid;
  }
</style>
<div class="tag"></div>
<script>
  const tag = document.querySelector('.tag')
  console.log(tag.offsetWidth)
</script>`,
    answer: '44',
  },
  {
    code: `<style>
  .box {
    width: 100px; padding: 10px;
    transform: scale(2);
  }
</style>
<div class="box">box</div>
<script>
  const box = document.querySelector('.box')
  console.log(box.offsetWidth,
    box.getBoundingClientRect().width)
</script>`,
    answer: '120 240',
  },
  {
    code: `<style>
  .box { width: 100.6px; border: 1px solid; }
</style>
<div class="box">box</div>
<script>
  const box = document.querySelector('.box')
  console.log(box.offsetWidth)
  console.log(box.getBoundingClientRect().width)
</script>`,
    answer: '103, then 102.59375',
  },
]
