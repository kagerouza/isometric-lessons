/**
 * Quiz code and answers: language-neutral. Each was run three times with real Node 26.15 (scripts/check-web.mjs);
 * answers are stdout, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `const { EventEmitter } = require('events')
const bus = new EventEmitter()

function mount(page) {
  bus.on('tick', () => page.render())
  // cleanup, returned to the caller
  return () => bus.off('tick', () => page.render())
}

for (let i = 0; i < 3; i++) {
  const unmount = mount({ render() {} })
  unmount()
}
console.log('listeners:', bus.listenerCount('tick'))`,
    answer: 'listeners: 3',
  },
  {
    code: `const v8 = require('v8'), vm = require('vm')
v8.setFlagsFromString('--expose-gc')
const gc = vm.runInNewContext('gc')

function watch(page, repeat) {
  const fn = () => page.rows.length
  if (repeat) return setInterval(fn, 1000)
  setTimeout(fn)
}
let a = { rows: new Array(1e5).fill(0) }
let b = { rows: new Array(1e5).fill(0) }
const refA = new WeakRef(a), refB = new WeakRef(b)
watch(a, false)
const t = watch(b, true)
a = b = null

setTimeout(() => {
  gc()
  const show = (r) => (r.deref() ? 'kept' : 'freed')
  console.log('a', show(refA), '· b', show(refB))
  clearInterval(t)
}, 50)`,
    answer: 'a freed · b kept',
  },
  {
    code: `const v8 = require('v8'), vm = require('vm')
v8.setFlagsFromString('--expose-gc')
const gc = vm.runInNewContext('gc')

const cache = new Map()
function remember(key, value) {
  cache.set(key, value)
  if (cache.size > 100)
    cache.delete(cache.keys().next().value)
}

let first = { rows: new Array(1e5).fill(0) }
const ref = new WeakRef(first)
remember('/page/0', first)
first = null
for (let i = 1; i < 1000; i++)
  remember(\`/page/\${i}\`, {})

setTimeout(() => {
  gc()
  console.log('size:', cache.size,
    '· first:', ref.deref() ? 'kept' : 'freed')
})`,
    answer: 'size: 100 · first: freed',
  },
]
