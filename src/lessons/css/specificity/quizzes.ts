/**
 * Quiz code and answers: language-neutral. Each was run in headless Edge with scripts/check-css.mjs
 * (800 × 600, default 8 px body margin); answers are the logged output, verbatim.
 */
export const quizzes = [
  {
    code: `<style>
  #x { color: red; }
  .a.b.c.d.e.f.g.h.i.j.k { color: blue; }
</style>
<p id="x" class="a b c d e f g h i j k">hi</p>
<script>
  const p = document.querySelector('p')
  console.log(getComputedStyle(p).color)
</script>`,
    answer: 'rgb(255, 0, 0)',
  },
  {
    code: `<style>
  :where(#app .title) { color: red; }
  h1 { color: blue; }
</style>
<div id="app">
  <h1 class="title">hi</h1>
</div>
<script>
  const h1 = document.querySelector('h1')
  console.log(getComputedStyle(h1).color)
</script>`,
    answer: 'rgb(0, 0, 255)',
  },
  {
    code: `<style>
  #msg { color: red; }
  p { color: blue !important; }
  p.note { color: green !important; }
  #msg.note { color: orange; }
</style>
<p id="msg" class="note">hi</p>
<script>
  const p = document.querySelector('p')
  console.log(getComputedStyle(p).color)
</script>`,
    answer: 'rgb(0, 128, 0)',
  },
]
