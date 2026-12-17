/**
 * Quiz code and answers: language-neutral. Each was run three times with real Node 26.15 (scripts/check-web.mjs);
 * answers are stdout, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `const v8 = require('v8'), fs = require('fs')

class Session {}
const kept = [new Session()]
for (let i = 0; i < 3; i++) new Session()

const file = v8.writeHeapSnapshot()
const snap = JSON.parse(fs.readFileSync(file))
fs.unlinkSync(file)
const { nodes, strings } = snap
const N = snap.snapshot.meta.node_fields.length
let count = 0
for (let i = 0; i < nodes.length; i += N) {
  const name = strings[nodes[i + 1]]
  if (nodes[i] === 3 && name === 'Session') count++
}
console.log('Session nodes:', count)`,
    answer: 'Session nodes: 1',
  },
  {
    code: `const v8 = require('v8'), vm = require('vm')
v8.setFlagsFromString('--expose-gc')
const gc = vm.runInNewContext('gc')

const memo = new Map()
function area(shape) {
  if (!memo.has(shape))
    memo.set(shape, shape.w * shape.h)
  return memo.get(shape)
}

let shape = { w: 2, h: 3 }
const ref = new WeakRef(shape)
area(shape)
shape = null // the caller is done with it

setTimeout(() => {
  gc()
  const alive = ref.deref() !== undefined
  console.log('shape alive:', alive)
  console.log('memo size:', memo.size)
})`,
    answer: 'shape alive: true · memo size: 1',
  },
  {
    code: `const v8 = require('v8'), vm = require('vm')
v8.setFlagsFromString('--expose-gc')
const gc = vm.runInNewContext('gc')

function make() {
  const big = new Array(1e6).fill(0)
  const ref = new WeakRef(big)
  const size = () => big.length // never returned
  return { ping: () => 'pong', ref }
}

const handle = make()
setTimeout(() => {
  gc()
  const alive = handle.ref.deref() !== undefined
  console.log(handle.ping(), 'big alive:', alive)
})`,
    answer: 'pong big alive: true',
  },
]
