/**
 * Quiz code and answers: language-neutral. Each was run with real Node 26.15 (scripts/check-web.mjs); answers are stdout,
 * lines joined with " · ".
 */
export const quizzes = [
  {
    code: `const base = { tags: ['a'], meta: { n: 1 } }
const a = { ...base }
const b = structuredClone(base)
a.tags.push('x')
b.meta.n = 2
console.log(base.tags.join(','), base.meta.n)`,
    answer: 'a,x 1',
  },
  {
    code: `// Proposed fix: "just freeze DEFAULTS"
const DEFAULTS = Object.freeze({ items: [] })
const newCart = (opts) => ({ ...DEFAULTS, ...opts })

const ana = newCart({ user: 'ana' })
ana.items.push({ price: 12 })
const ben = newCart({ user: 'ben' })
console.log('ben items:', ben.items.length)`,
    answer: 'ben items: 1',
  },
  {
    code: `// The tests written for the bug report
const DEFAULTS = { items: [] }
const newCart = (o) => ({ ...DEFAULTS, ...o })

const ben = newCart({ user: 'ben' })
console.log('ben empty:', ben.items.length === 0)
const ana = newCart({ user: 'ana' })
ana.items.push('book')
console.log('ana has 1:', ana.items.length === 1)
console.log('ben now:', ben.items.length)`,
    answer: 'ben empty: true · ana has 1: true · ben now: 1',
  },
]
