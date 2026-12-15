/**
 * Quiz code and answers: language-neutral. Each was run in headless Edge with scripts/check-web.mjs (served over
 * http://localhost); answers are the logged output without the `log · ` prefix, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `<div id="box"><button>go</button></div>
<script>
  const box = document.querySelector('#box')
  const btn = document.querySelector('button')
  box.addEventListener('click', (e) => {
    console.log('box capture')
    e.stopPropagation()
  }, true)
  btn.addEventListener('click', () => {
    console.log('button')
  })
  box.addEventListener('click', () => {
    console.log('box bubble')
  })
  btn.click()
</script>`,
    answer: 'box capture',
  },
  {
    code: `<a href="#next">next</a>
<script>
  const a = document.querySelector('a')
  a.addEventListener('click', (e) => {
    e.preventDefault()
    console.log('prevented?', e.defaultPrevented)
  }, { passive: true })
  a.click()
  console.log('hash:', location.hash)
</script>`,
    answer: 'prevented? false · hash: #next',
  },
  {
    code: `<div id="box"><button>go</button></div>
<script>
  const box = document.querySelector('#box')
  const btn = document.querySelector('button')
  btn.addEventListener('click', (e) => {
    console.log('first')
    e.stopPropagation()
  })
  btn.addEventListener('click', () => {
    console.log('second')
  })
  box.addEventListener('click', () => {
    console.log('box')
  })
  btn.click()
</script>`,
    answer: 'first · second',
  },
]
