/**
 * Quiz code and answers: language-neutral. Each was run in headless Edge with scripts/check-web.mjs (served over
 * http://localhost); answers are the logged output without the `log · ` prefix, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `<script>
  const a = { n: 1, when: new Date(0) }
  a.self = a
  const b = structuredClone(a)
  console.log(b.self === b, b === a)
  console.log(b.when === a.when, b.when.getTime())
</script>`,
    answer: 'true false · false 0',
  },
  {
    code: `<script>
  const buf = new ArrayBuffer(4)
  const moved = structuredClone(buf, { transfer: [buf] })
  console.log(buf.byteLength, moved.byteLength)
  try {
    new Uint8Array(buf)
  } catch (e) {
    console.log(e.name)
  }
</script>`,
    answer: '0 4 · TypeError',
  },
  {
    code: `<script type="text/plain" data-file="w.js">
  onmessage = (e) => postMessage(typeof e.data.hi)
</script>
<script>
  class User {
    name = 'ann'
    hi() { return 'hi' }
  }
  const w = new Worker('/w.js')
  w.onmessage = (e) => {
    console.log(e.data)
    done()
  }
  try {
    w.postMessage({ hi() { return 1 } })
  } catch (e) {
    console.log(e.name)
  }
  w.postMessage(new User())
</script>`,
    answer: 'DataCloneError · undefined',
  },
]
