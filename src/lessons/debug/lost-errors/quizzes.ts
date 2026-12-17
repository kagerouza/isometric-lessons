/**
 * Quiz code and answers: language-neutral. Each was run with real Node 26.15 (scripts/check-web.mjs); answers are stdout,
 * lines joined with " · ".
 */
export const quizzes = [
  {
    code: `process.on('unhandledRejection', (e) =>
  console.log('unhandled:', e.message))

async function main() {
  try {
    [1, 2].forEach(async (n) => {
      throw new Error('bad ' + n)
    })
    console.log('try finished')
  } catch (e) {
    console.log('caught:', e.message)
  }
}
main()`,
    answer: 'try finished · unhandled: bad 1 · unhandled: bad 2',
  },
  {
    code: `function parsePrice(text) {
  try {
    return JSON.parse(text).price.toFixed(2)
  } catch (err) {
    throw new Error(\`bad price: \${text}\`)
  }
}
try {
  parsePrice('{"price":"9.5"}')
} catch (e) {
  console.log(e.message)
  console.log('cause:', e.cause?.message)
}`,
    answer: 'bad price: {"price":"9.5"} · cause: undefined',
  },
  {
    code: `try {
  throw { code: 'E_AUTH', message: 'denied' }
} catch (e) {
  console.log(e instanceof Error)
  console.log(e.stack)
  console.log(\`failed: \${e}\`)
}`,
    answer: 'false · undefined · failed: [object Object]',
  },
]
