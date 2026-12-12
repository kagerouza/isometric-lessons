/**
 * Quiz code and answers: language-neutral. Each was run in headless Edge with scripts/check-css.mjs
 * (800 × 600, default 8 px body margin); answers are the logged output, verbatim.
 */
export const quizzes = [
  {
    code: `<style>
  p { color: red !important; }
</style>
<p style="color: blue">hello</p>
<script>
  const p = document.querySelector('p')
  console.log(getComputedStyle(p).color)
</script>`,
    answer: 'rgb(255, 0, 0)',
  },
  {
    code: `<style>
  @layer base {
    p { color: red !important; }
  }
  #msg.note { color: blue; }
</style>
<p id="msg" class="note">hello</p>
<script>
  const p = document.querySelector('p')
  console.log(getComputedStyle(p).color)
</script>`,
    answer: 'rgb(255, 0, 0)',
  },
  {
    code: `<style>
  .box p { color: red; }
  p { color: blue; }
  p.note { color: green; }
</style>
<div class="box">
  <p class="note">one</p>
  <p>two</p>
</div>
<script>
  for (const p of document.querySelectorAll('p')) {
    const { color } = getComputedStyle(p)
    console.log(p.textContent, color)
  }
</script>`,
    answer: 'one rgb(0, 128, 0), then two rgb(255, 0, 0)',
  },
]
