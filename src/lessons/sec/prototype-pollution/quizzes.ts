/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-pg.mjs (Node 26.15), three times with
 * identical output; answers are stdout, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `// "We block __proto__, so the merge is safe."
function merge(target, src) {
  for (const key in src) {
    if (key === '__proto__') continue
    const v = src[key]
    if (v && typeof v === 'object') {
      if (!target[key]) target[key] = {}
      merge(target[key], v)
    } else target[key] = v
  }
  return target
}

merge({}, JSON.parse(\`{"constructor":
  {"prototype": {"isAdmin": true}}}\`))
console.log(({}).isAdmin)`,
    answer: 'true',
  },
  {
    code: `const plain = { read: true }
const bare = Object.assign(Object.create(null),
  { read: true })
const map = new Map([['read', true]])

const action = 'constructor' // from the request
console.log(!!plain[action], !!bare[action],
  map.has(action))`,
    answer: 'true false false',
  },
  {
    code: `const body = JSON.parse(
  '{"__proto__":{"isAdmin":true}}')

const spread = { ...body }
const assigned = Object.assign({}, body)
console.log(spread.isAdmin, assigned.isAdmin,
  ({}).isAdmin)`,
    answer: 'undefined true undefined',
  },
]
