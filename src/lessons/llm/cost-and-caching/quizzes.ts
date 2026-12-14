/**
 * Quiz code and answers: language-neutral. Each was run with real Node (scripts/check-dsa-lesson.mjs), three times with
 * identical output; answers are stdout, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `// fake API: a 5-minute cache. A write or a read
// keeps the entry alive for 5 more minutes.
let expires = -1
function call(minute) {
  const hit = minute <= expires
  expires = minute + 5
  return hit ? 'read' : 'write'
}
// One user's requests, in minutes since 9:00:
const times = [0, 2, 4, 11, 13, 30]
console.log(times.map(call).join(' '))`,
    answer: "write read read write read write",
  },
  {
    code: `// fake API cache: exact match on the serialized
// prefix, tools first, then system.
const cache = new Set()
function call(tools, system) {
  const key = JSON.stringify([tools, system])
  const hit = cache.has(key)
  cache.add(key)
  return hit ? 'read' : 'write'
}
const MANUAL = 'Unplug the router. '.repeat(4200)
// PR: "List the most-used tools first, so the
// model notices them."
const used = { track: 0, refund: 0, reset: 0 }
const tools = () => Object.keys(used)
  .sort((a, b) => used[b] - used[a])
  .map((name) => ({ name }))
const log = []
const asked = ['refund', 'track', 'refund', 'reset',
  'reset', 'reset']
for (const t of asked) {
  log.push(call(tools(), MANUAL))
  used[t]++ // the model asked for this tool
}
console.log(log.join(' '))`,
    answer: "write write read read read write",
  },
  {
    code: `// fake API: a marked prefix shorter than MIN tokens
// is not cached (the real minimum depends on the
// model). Usage as [input, write, read].
const MIN = 1024
const cache = new Set()
function usage(name, tokens) {
  if (tokens < MIN) return [tokens, 0, 0]
  if (cache.has(name)) return [0, 0, tokens]
  cache.add(name)
  return [0, tokens, 0]
}
for (const [name, tokens] of [['short', 800],
  ['long', 3000]])
  for (const n of [1, 2])
    console.log(name, n, ...usage(name, tokens))`,
    answer: "short 1 800 0 0 · short 2 800 0 0 · long 1 0 3000 0 · long 2 0 0 3000",
  },
]
