/**
 * Quiz code and answers: language-neutral. Each was built and run with scripts/check-nuxt-lesson.mjs (real Nuxt 4.7),
 * three times with identical output. Answers are the printed lines joined with " · ".
 */
export const quizzes = [
  {
    code: `// PR: "Cache /api/me. One key keeps it simple."
// @file: server/api/me.ts
export default defineCachedEventHandler((event) => {
  const user = getCookie(event, 'user')
  console.log('handler for', user)
  return { user }
}, {
  maxAge: 60,
  varies: ['cookie'],
  getKey: () => 'me',
})

// @file: run.js
for (const who of ['ana', 'ben']) {
  const res = await http('/api/me', {
    headers: { cookie: \`user=\${who}\` },
  })
  const { user } = await res.json()
  console.log(who, 'gets', user)
}`,
    answer: 'server · handler for ana · ana gets ana · ben gets ana',
  },
  {
    code: `// @file: server/api/price.ts
let runs = 0
export default defineCachedEventHandler((event) => {
  runs++
  return { id: getQuery(event).id, runs }
}, { maxAge: 60 })

// @file: run.js
for (const id of [1, 1, 2]) {
  const res = await http(\`/api/price?id=\${id}\`)
  const body = await res.json()
  console.log('id', body.id, 'runs', body.runs)
}`,
    answer: 'id 1 runs 1 · id 1 runs 1 · id 2 runs 2',
  },
  {
    code: `// @file: server/api/cart.ts
export default defineCachedEventHandler((event) => {
  const user = getCookie(event, 'user')
  console.log('handler for', user)
  return { owner: user ?? 'nobody' }
}, { maxAge: 60 })

// @file: run.js
for (const who of ['ana', 'ben']) {
  const res = await http('/api/cart', {
    headers: { cookie: \`user=\${who}\` },
  })
  const { owner } = await res.json()
  console.log(who, 'gets', owner)
}`,
    answer: 'server · handler for undefined · ana gets nobody · ben gets nobody',
  },
]
