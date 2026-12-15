/**
 * Quiz code and answers: language-neutral. Each was run in real Node (scripts/check-dsa-lesson.mjs);
 * answers are the printed output, verbatim (printed lines joined with " · ").
 */
export const quizzes = [
  {
    code: `const deps = { app: ['ui', 'api'], ui: ['lib'],
  api: ['lib', 'db'], lib: [], db: [] }
const need = {}, unblocks = {}
for (const t in deps) {
  need[t] = deps[t].length
  for (const d of deps[t])
    (unblocks[d] ??= []).push(t)
}
const names = Object.keys(deps)
const ready = names.filter((t) => !need[t])
const done = []
while (ready.length) {
  const t = ready.shift()
  done.push(t)
  for (const u of unblocks[t] ?? [])
    if (--need[u] === 0) ready.push(u)
}
console.log(done.join(' '))`,
    answer: 'lib db ui api app',
  },
  {
    code: `const deps = { a: [], b: ['a', 'd'], c: ['b'],
  d: ['c'], e: ['a'], f: ['c'] }
const need = {}, unblocks = {}
for (const t in deps) {
  need[t] = deps[t].length
  for (const d of deps[t])
    (unblocks[d] ??= []).push(t)
}
const names = Object.keys(deps)
const ready = names.filter((t) => !need[t])
const done = []
while (ready.length) {
  const t = ready.shift()
  done.push(t)
  for (const u of unblocks[t] ?? [])
    if (--need[u] === 0) ready.push(u)
}
const stuck = names.filter((t) => need[t])
console.log('done:', done.join(' '))
console.log('stuck:', stuck.join(' '))`,
    answer: 'done: a e · stuck: b c d f',
  },
  {
    code: `const deps = { app: ['ui', 'api'], ui: ['lib'],
  api: ['lib'], lib: [] }
const seen = new Set()
const out = []
function visit(t) {
  if (seen.has(t)) return
  seen.add(t)
  for (const d of deps[t]) visit(d)
  out.push(t) // after everything it needs
}
for (const t in deps) visit(t)
console.log(out.join(' '))`,
    answer: 'lib ui api app',
  },
]
