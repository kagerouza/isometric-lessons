/**
 * Quiz code and answers: language-neutral. Each was run with real Node 26.15 (scripts/check-web.mjs); answers are stdout,
 * lines joined with " · ".
 */
export const quizzes = [
  {
    code: `// Five samples, each a stack, bottom first.
const samples = [
  ['main', 'load', 'parse'],
  ['main', 'load', 'parse'],
  ['main', 'load'],
  ['main', 'draw'],
  ['main', 'draw', 'parse'],
]
const self = (f) =>
  samples.filter((s) => s.at(-1) === f).length
const total = (f) =>
  samples.filter((s) => s.includes(f)).length
for (const f of ['main', 'load', 'parse']) {
  console.log(f, 'self', self(f), 'total', total(f))
}`,
    answer: 'main self 0 total 5 · load self 1 total 3 · parse self 3 total 3',
  },
  {
    code: `const { Session } = require('inspector/promises')
const rows = Array.from({ length: 5000 },
  (_, i) => ({ name: \`user \${(i * 7919) % 5000}\` }))

async function main() {
  const s = new Session()
  s.connect()
  await s.post('Profiler.enable')
  await s.post('Profiler.start')
  for (let i = 0; i < 20; i++) {
    rows.slice().sort((a, b) =>
      a.name.localeCompare(b.name))
  }
  const { profile } = await s.post('Profiler.stop')
  // The node that is on top in the most samples:
  const hits = {}
  for (const id of profile.samples) {
    hits[id] = (hits[id] ?? 0) + 1
  }
  const [[id]] = Object.entries(hits)
    .sort((a, b) => b[1] - a[1])
  const top = profile.nodes.find((n) => n.id == id)
  const { functionName, lineNumber } = top.callFrame
  console.log(JSON.stringify(functionName),
    'line', lineNumber + 1)
}
main()`,
    answer: '"" line 11',
  },
  {
    code: `// Self-time shares from a profile of handle().
const self = { byName: 0.6, escape: 0.2 }

// Best case if one function gets 2× faster:
function speedup(fn) {
  const after = 1 - self[fn] / 2
  return Math.round((1 / after - 1) * 100) + '%'
}
console.log('the PR (escape):', speedup('escape'))
console.log('byName instead:', speedup('byName'))`,
    answer: 'the PR (escape): 11% · byName instead: 43%',
  },
]
