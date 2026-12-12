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
  root.innerHTML = '<b>tap</b>'
  host.addEventListener('click', (e) => {
    const first = e.composedPath()[0]
    console.log(e.target.localName, first.localName)
  })
  root.querySelector('b').click()
</script>`,
    answer: 'x-a b',
  },
  {
    code: `<x-a></x-a><x-b></x-b>
<script>
  document.addEventListener('click', (e) => {
    const path = e.composedPath()
    console.log(path.length, path[0].localName)
  })
  for (const tag of ['x-a', 'x-b']) {
    const host = document.querySelector(tag)
    const mode = tag === 'x-a' ? 'open' : 'closed'
    const root = host.attachShadow({ mode })
    root.innerHTML = '<b>tap</b>'
    root.querySelector('b').click()
  }
</script>`,
    answer: '7 b · 5 x-b',
  },
  {
    code: `<x-a></x-a>
<script>
  const host = document.querySelector('x-a')
  const root = host.attachShadow({ mode: 'open' })
  root.innerHTML = '<b>tap</b>'
  host.addEventListener('ping', (e) => {
    console.log('host', e.eventPhase)
  })
  document.addEventListener('ping', () => {
    console.log('document')
  })
  const ping = new Event('ping', { composed: true })
  root.querySelector('b').dispatchEvent(ping)
</script>`,
    answer: 'host 2',
  },
]
