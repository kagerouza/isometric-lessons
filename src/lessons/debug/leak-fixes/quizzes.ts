/**
 * Quiz code and answers: language-neutral. Each was run three times with real Node 26.15 (scripts/check-web.mjs); answers
 * are stdout, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `import v8 from 'node:v8'
import vm from 'node:vm'
v8.setFlagsFromString('--expose-gc')
const gc = vm.runInNewContext('gc')
const tick = () => new Promise(setImmediate)

const owners = new WeakMap()
let doc = { title: 'draft' }
owners.set(doc, { doc, by: 'ana' })
const ref = new WeakRef(doc)
doc = null
await tick(); gc(); await tick()
console.log(ref.deref() ? 'alive' : 'collected')`,
    answer: 'collected',
  },
  {
    code: `// "Fix the leak: switch the cache to a WeakMap"
const cache = new WeakMap()
function getUser(id) {
  if (!cache.has(id)) cache.set(id, { id })
  return cache.get(id)
}
try {
  console.log(getUser('u1'))
} catch (err) {
  console.log(err.name + ':', err.message)
}`,
    answer: 'TypeError: Invalid value used as weak map key',
  },
  {
    code: `const { EventEmitter } = require('node:events')
class Chart {
  constructor(bus) {
    this.bus = bus
    bus.on('data', this.draw.bind(this))
  }
  draw() {}
  destroy() {
    this.bus.off('data', this.draw.bind(this))
  }
}
const bus = new EventEmitter()
for (let i = 0; i < 3; i++) new Chart(bus).destroy()
console.log('listeners:', bus.listenerCount('data'))`,
    answer: 'listeners: 3',
  },
]
