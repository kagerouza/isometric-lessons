/**
 * Quiz code and answers: language-neutral. Each was run three times with real Node 26.15 (scripts/check-web.mjs);
 * answers are stdout, lines joined with " · ". Times are rounded to 100 ms in the code itself.
 */
export const quizzes = [
  {
    code: `const t0 = Date.now()
const ms = () =>
  Math.round((Date.now() - t0) / 100) * 100
const get = (v) =>
  new Promise((ok) => setTimeout(ok, 100, v))

async function profile() {
  const user = await get('ann')
  const posts = get('posts of ' + user)
  const friends = get('friends')
  await Promise.all([posts, friends])
  console.log('ready ~' + ms() + ' ms')
}
profile()`,
    answer: 'ready ~200 ms',
  },
  {
    code: `const save = (id) => new Promise((ok) => {
  setTimeout(() => {
    console.log('saved', id)
    ok()
  }, 100)
})

async function saveAll(ids) {
  ids.forEach(async (id) => {
    await save(id)
  })
  console.log('all saved')
}
saveAll(['a', 'b'])`,
    answer: 'all saved · saved a · saved b',
  },
  {
    code: `const t0 = Date.now()
const ms = () =>
  Math.round((Date.now() - t0) / 100) * 100
const get = (n) =>
  new Promise((ok) => setTimeout(ok, n))

async function main() {
  await Promise.all([get(300), get(100), get(200)])
  const all = ms()
  for (const n of [300, 100, 200]) await get(n)
  console.log('all:', all, '· loop:', ms() - all)
}
main()`,
    answer: 'all: 300 · loop: 600',
  },
]
