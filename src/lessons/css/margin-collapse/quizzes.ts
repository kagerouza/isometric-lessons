/**
 * Quiz code and answers: language-neutral. Each was run in headless Edge with scripts/check-css.mjs
 * (800 × 600, body margin set to 0 in each sample); answers are the logged output, verbatim.
 */
export const quizzes = [
  {
    code: `<style>
  body { margin: 0; }
  .a, .b { height: 40px; }
  .empty { margin: 20px 0 30px; }
</style>
<div class="a"></div>
<div class="empty"></div>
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
  body { margin: 0; }
  .a, .b { height: 40px; }
  .a { margin-bottom: 30px; }
  .b { margin-top: -50px; }
</style>
<div class="a"></div>
<div class="b"></div>
<script>
  const b = document.querySelector('.b')
  console.log('b top:', b.getBoundingClientRect().top)
</script>`,
    answer: 'b top: 20',
  },
  {
    code: `<style>
  body { margin: 0; }
  .a, .b { height: 40px; }
  .a { margin-bottom: 30px; }
  .b { margin-top: 20px; }
</style>
<div class="col">
  <div class="a"></div>
  <div class="b"></div>
</div>
<script>
  const col = document.querySelector('.col')
  const b = document.querySelector('.b')
  const gap = () => b.getBoundingClientRect().top - 40
  console.log('gap:', gap())
  col.style.display = 'flex'
  col.style.flexDirection = 'column'
  console.log('gap:', gap())
</script>`,
    answer: 'gap: 30, then gap: 50',
  },
]
