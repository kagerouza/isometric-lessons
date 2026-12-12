/**
 * Quiz code and answers: language-neutral. Each quiz was its own app (plus a plain root layout and
 * next.config.ts with cacheComponents: true), built with `next build` and, for quiz 2, served with `next start`
 * (Next.js 16.5.1). Output copied verbatim (route-table spacing condensed).
 */
export const quizzes = [
  {
    code: `// app/users/route.ts
type Q = { id: number; tab?: string }

async function getUser(q: Q) {
  'use cache'
  console.log('run getUser', JSON.stringify(q))
  return q.id
}

export async function GET() {
  await getUser({ id: 1 })
  await getUser({ id: 1 })
  await getUser({ id: 1, tab: 'a' })
  await getUser({ tab: 'a', id: 1 })
  return Response.json('ok')
}
// then: next build`,
    answer:
      'build · run getUser {"id":1} · build · run getUser {"id":1,"tab":"a"} · build · run getUser {"tab":"a","id":1} (three runs, all during the build: └ ○ /users 15m 1y)',
  },
  {
    code: `// app/total/route.ts
class Money {
  constructor(public cents: number) {}
}

async function total(m: Money) {
  'use cache'
  console.log('run total')
  return m.cents * 2
}

export async function GET(req: Request) {
  const n = new URL(req.url).searchParams.get('n')
  const m = new Money(Number(n))
  return Response.json(await total(m))
}
// then: next start, GET /total?n=5`,
    answer:
      "http · 500 Internal Server Error · server · run total · server · ⨯ Error: Cannot access cents on the server. You cannot dot into a temporary client reference from a server component. You can only pass the value through to the client.",
  },
  {
    code: `// app/page.tsx
import { cacheLife } from 'next/cache'

async function getRate() {
  'use cache'
  cacheLife('seconds')
  return 1.08
}

export default async function Page() {
  return <p>rate {await getRate()}</p>
}
// then: next build`,
    answer:
      'build · Error: Route "/": Next.js encountered uncached or runtime data during prerendering. … Export encountered an error on /page: /, exiting the build. (With \'minutes\' instead: ┌ ○ /  1m  1h)',
  },
]
