/**
 * Quiz code and answers: language-neutral. Each was run with real Node 26.15 (scripts/check-web.mjs); answers are stdout,
 * lines joined with " · ".
 */
export const quizzes = [
  {
    code: `let current // set when a request starts
const log = (msg) => console.log(current, msg)
const wait = (ms) =>
  new Promise((r) => setTimeout(r, ms))

async function handle(id, ms) {
  current = id
  log('start')
  await wait(ms)
  log('end')
}
handle('r1', 20)
handle('r2', 10)`,
    answer: 'r1 start · r2 start · r2 end · r2 end',
  },
  {
    code: `const { AsyncLocalStorage } = require('async_hooks')
const als = new AsyncLocalStorage()

als.run({ id: 'r1' }, () => {
  setTimeout(() => {
    console.log('timer', als.getStore())
  })
})
console.log('outside', als.getStore())`,
    answer: 'outside undefined · timer { id: \'r1\' }',
  },
  {
    code: `const err = new Error('card declined')
console.log(JSON.stringify({ msg: 'failed', err }))

const { message } = err
const line = { msg: 'failed', message }
console.log(JSON.stringify(line))`,
    answer: '{"msg":"failed","err":{}} · {"msg":"failed","message":"card declined"}',
  },
]
