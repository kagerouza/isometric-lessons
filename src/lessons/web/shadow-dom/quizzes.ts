/**
 * Quiz code and answers: language-neutral. Each was run in headless Edge with scripts/check-web.mjs (served over
 * http://localhost); answers are the logged output without the `log · ` prefix, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `<style>
  p { color: red; }
</style>
<x-a></x-a>
<script>
  const host = document.querySelector('x-a')
  const root = host.attachShadow({ mode: 'closed' })
  root.innerHTML = '<p>hi</p>'
  const p = root.querySelector('p')
  console.log(host.shadowRoot, getComputedStyle(p).color)
</script>`,
    answer: 'null rgb(0, 0, 0)',
  },
  {
    code: `<style>
  * { color: red; margin: 0; }
</style>
<x-a></x-a>
<script>
  const root = document.querySelector('x-a')
    .attachShadow({ mode: 'open' })
  root.innerHTML = '<p>hi</p>'
  const s = getComputedStyle(root.querySelector('p'))
  console.log(s.color, s.marginTop)
</script>`,
    answer: 'rgb(255, 0, 0) 16px',
  },
  {
    code: `<style>
  :root { --accent: green; }
  .b { --accent: blue; }
</style>
<x-a class="a"></x-a>
<x-a class="b"></x-a>
<script>
  for (const host of document.querySelectorAll('x-a')) {
    const root = host.attachShadow({ mode: 'open' })
    root.innerHTML = \`<style>
      p { color: var(--accent, red); }
    </style><p>hi</p>\`
    const p = root.querySelector('p')
    console.log(host.className, getComputedStyle(p).color)
  }
</script>`,
    answer: 'a rgb(0, 128, 0) · b rgb(0, 0, 255)',
  },
]
