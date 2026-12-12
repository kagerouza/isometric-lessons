/**
 * Quiz code and answers: language-neutral. Each was run in headless Edge with scripts/check-web.mjs (served over
 * http://localhost); answers are the logged output without the `log · ` prefix, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `<x-a></x-a>
<script>
  const host = document.querySelector('x-a')
  const root = host.attachShadow({ mode: 'open' })
  root.innerHTML = '<slot>fallback</slot>'
  const slot = root.querySelector('slot')
  console.log(slot.assignedNodes().length)
  const flat = slot.assignedNodes({ flatten: true })
  console.log(flat.length, flat[0].data)
  host.textContent = 'given'
  console.log(slot.assignedNodes()[0].data)
</script>`,
    answer: '0 · 1 fallback · given',
  },
  {
    code: `<x-b><b slot="nope">hidden</b><i>shown</i></x-b>
<script>
  const host = document.querySelector('x-b')
  const root = host.attachShadow({ mode: 'open' })
  root.innerHTML = '<slot></slot>'
  const [b, i] = host.children
  const slotOf = (el) => el.assignedSlot?.tagName
  console.log(slotOf(b), slotOf(i))
  const h = (el) => el.offsetHeight
  console.log(h(b), h(i) > 0)
</script>`,
    answer: 'undefined SLOT · 0 true',
  },
  {
    code: `<x-c><p>a <span>b</span></p></x-c>
<script>
  const host = document.querySelector('x-c')
  const root = host.attachShadow({ mode: 'open' })
  root.innerHTML = \`<style>
    ::slotted(p) { color: red; }
    ::slotted(span) { color: blue; }
  </style><slot></slot>\`
  const color = (sel) =>
    getComputedStyle(host.querySelector(sel)).color
  console.log(color('p'), color('span'))
</script>`,
    answer: 'rgb(255, 0, 0) rgb(255, 0, 0)',
  },
]
