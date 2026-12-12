/**
 * Quiz code and answers: language-neutral. Each was run in headless Edge with scripts/check-css.mjs
 * (800 × 600, default 8 px body margin); answers are the logged output, verbatim.
 */
export const quizzes = [
  {
    code: `<style>
  @layer components, utilities;
  @layer utilities { .p { color: red; } }
  @layer components {
    #card .title.big { color: blue; }
  }
</style>
<div id="card"><h2 class="title big p">hi</h2></div>
<script>
  const h2 = document.querySelector('h2')
  console.log(getComputedStyle(h2).color)
</script>`,
    answer: 'rgb(255, 0, 0)',
  },
  {
    code: `<style>
  @layer base {
    p { color: red !important; }
  }
  #msg.note { color: blue !important; }
</style>
<p id="msg" class="note">hi</p>
<script>
  const p = document.querySelector('p')
  console.log(getComputedStyle(p).color)
</script>`,
    answer: 'rgb(255, 0, 0)',
  },
  {
    code: `<style>
  @layer theme { p { color: red; } }
  @layer base { p { color: blue; } }
  @layer theme { p { color: green; } }
</style>
<p>hi</p>
<script>
  const p = document.querySelector('p')
  console.log(getComputedStyle(p).color)
</script>`,
    answer: 'rgb(0, 0, 255)',
  },
]
