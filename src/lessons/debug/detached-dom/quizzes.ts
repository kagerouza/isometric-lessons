/**
 * Quiz code and answers: language-neutral. Each page was run three times in headless Edge with scripts/check-web.mjs
 * (served over http://localhost); answers are the logged output without the `log · ` prefix, lines joined with " · ".
 * untilGC() is the same helper as in the lesson: allocate until a probe element is collected.
 */
export const quizzes = [
  {
    code: `<script type="module">
  const el = (tag) => document.createElement(tag)
  let junk
  async function untilGC() {
    const probe = new WeakRef(el('p'))
    while (probe.deref()) {
      junk = Array.from({ length: 1e5 }, () => ({}))
      await new Promise((r) => setTimeout(r))
    }
  }
  function showPanel() {
    const panel = el('div')
    document.body.append(panel)
    addEventListener('resize', () => panel.id)
    panel.remove() // closed straight away
    return new WeakRef(panel)
  }
  const ref = showPanel()
  await untilGC()
  console.log(ref.deref() ? 'kept' : 'freed')
  done()
</script>`,
    answer: 'kept',
  },
  {
    code: `<script type="module">
  const el = (tag) => document.createElement(tag)
  let junk
  async function untilGC() {
    const probe = new WeakRef(el('p'))
    while (probe.deref()) {
      junk = Array.from({ length: 1e5 }, () => ({}))
      await new Promise((r) => setTimeout(r))
    }
  }
  const ul = document.body.appendChild(el('ul'))
  const byId = new Map() // rows cached by id
  for (let id = 0; id < 3; id++)
    byId.set(id, ul.appendChild(el('li')))
  const ref = new WeakRef(byId.get(0))
  ul.innerHTML = ''
  await untilGC()
  const li = ref.deref()
  const state = li ? 'kept' : 'freed'
  console.log(byId.size, state, li?.isConnected)
  done()
</script>`,
    answer: '3 kept false',
  },
  {
    code: `<p id="msg">hi</p>
<script>
  const msg = document.getElementById('msg')
  msg.remove()
  msg.textContent += '!'
  console.log(msg.isConnected, msg.textContent)
  console.log(document.getElementById('msg'))
  document.body.append(msg)
  console.log(msg.isConnected, msg.textContent)
</script>`,
    answer: 'false hi! · null · true hi!',
  },
]
