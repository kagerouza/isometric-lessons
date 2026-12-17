/**
 * Quiz code and answers: language-neutral. Each was run with real Node 26.15 (scripts/check-web.mjs); answers are stdout,
 * lines joined with " · ".
 */
export const quizzes = [
  {
    code: `function total(items) {
  return items.map((it) => it.price.amount)
}
try {
  total([{ price: { amount: 1 } }, {}])
} catch (err) {
  console.log(err.message)
  for (const f of err.stack.split('\\n').slice(1, 4)) {
    const named = f.includes(' (')
    console.log(named ? f.trim().split(' (')[0] : '(no name)')
  }
}`,
    answer: 'Cannot read properties of undefined (reading \'amount\') · (no name) · at Array.map · at total',
  },
  {
    code: `async function load() {
  await null
  throw new Error('no user')
}
async function withAwait() {
  return await load()
}
async function withoutAwait() {
  return load()
}
const name = (e) => e.stack.split('\\n')
  .filter((l) => l.includes('async'))
  .map((l) => l.trim().split(' (')[0])
withAwait().catch((e) => console.log(name(e)))
withoutAwait().catch((e) => console.log(name(e)))`,
    answer: '[ \'at async withAwait\' ] · []',
  },
  {
    code: `function down(n) {
  if (n === 0) throw new Error('bottom')
  return down(n - 1)
}
try {
  down(50)
} catch (err) {
  const lines = err.stack.split('\\n').length - 1
  console.log('frames shown:', lines)
}
Error.stackTraceLimit = Infinity
try {
  down(50)
} catch (err) {
  const lines = err.stack.split('\\n').length - 1
  console.log('frames shown:', lines)
}`,
    answer: 'frames shown: 10 · frames shown: 59',
  },
]
