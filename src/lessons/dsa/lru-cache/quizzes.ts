/**
 * Quiz code and answers: language-neutral. Each was run in real Node (scripts/check-dsa-lesson.mjs);
 * answers are the printed output, verbatim (printed lines joined with " · ").
 */
export const quizzes = [
  {
    code: `const cache = new Map()
function get(k) {
  if (!cache.has(k)) return 'miss'
  const v = cache.get(k)
  cache.delete(k)
  cache.set(k, v)
  return v
}
function put(k, v) {
  cache.delete(k)
  cache.set(k, v)
  if (cache.size > 2)
    cache.delete(cache.keys().next().value)
}
put('x', 1)
put('y', 2)
get('x')
put('z', 3)
console.log(get('y'), [...cache.keys()].join(' '))`,
    answer: 'miss x z',
  },
  {
    code: `const cache = new Map()
function put(k, v) {
  cache.set(k, v) // no delete first
  if (cache.size > 2)
    cache.delete(cache.keys().next().value)
}
put('a', 1)
put('b', 2)
put('a', 10)
put('c', 3)
console.log([...cache.keys()].join(' '))`,
    answer: 'b c',
  },
  {
    code: `function touch(keys, key) {
  let i = 0, slots = 1
  for (; keys[i] !== key; i++) slots++
  for (; i < keys.length - 1; i++, slots++)
    keys[i] = keys[i + 1]
  keys[i] = key
  return slots
}
const keys = ['a', 'b', 'c', 'd', 'e']
console.log(touch(keys, 'a'), touch(keys, 'c'))
console.log(touch(keys, 'c'), keys.join(''))`,
    answer: '5 5 · 5 bdeac',
  },
]
