/**
 * Quiz code and answers: language-neutral. Each snippet was saved as app/q<n>/page.tsx (plus the
 * imports of connection and cache, and a route handler at API that logs every hit), built with
 * Next.js 16.5.1 and requested once with curl. Server lines copied verbatim.
 */
export const quizzes = [
  {
    code: `// app/q/page.tsx: no cache() this time
async function getUser(id: string) {
  console.log('getUser', id)
  return { id }
}
async function Badge() {
  await getUser('1')
  return <i>badge</i>
}
export default async function Page() {
  await connection()
  await getUser('1')
  await getUser('1')
  return <Badge />
}`,
    answer: 'getUser 1 · getUser 1 · getUser 1',
  },
  {
    code: `// app/q/page.tsx: API's route.ts logs each hit
const save = () => fetch(API, { method: 'POST' })
const load = () => fetch(API, { cache: 'no-store' })
async function Child() {
  await save()
  await load()
  return <i>child</i>
}
export default async function Page() {
  await connection()
  await save()
  await load()
  return <Child />
}`,
    answer: 'POST /api/echo, hit 1 · GET /api/echo, hit 2 · POST /api/echo, hit 3',
  },
  {
    code: `// app/q/page.tsx
const getUser = cache(async (id: string | number) => {
  console.log('getUser', id, typeof id)
  return { id }
})
const getOrg = cache(async (q: { id: number }) => {
  console.log('getOrg', q.id)
  return q
})
async function Child() {
  await getUser(1)
  await getOrg({ id: 1 })
  return <i>child</i>
}
export default async function Page() {
  await connection()
  await getUser('1')
  await getUser(1)
  await getOrg({ id: 1 })
  return <Child />
}`,
    answer: 'getUser 1 string · getUser 1 number · getOrg 1 · getOrg 1',
  },
]
