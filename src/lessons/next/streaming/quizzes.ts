/**
 * Quiz code and answers: language-neutral. Each quiz was built and served with Next.js 16.5.1 under the
 * same root layout as the lesson, read chunk by chunk with fetch + getReader(), and checked in headless
 * Edge (page text at 0.3 s, 1.3 s and 2.4 s). Times are rounded.
 */
export const quizzes = [
  {
    code: `// app/inbox/loading.tsx
export default function Loading() {
  return <p>Loading inbox…</p>
}

// app/inbox/page.tsx
import { connection } from 'next/server'

export default async function Inbox() {
  await connection()
  await new Promise((r) => setTimeout(r, 1500))
  return <p>5 unread</p>
}`,
    answer: 'http · ~0 s  <nav>My app</nav> + <p>Loading inbox…</p> · ~1.5 s  <div hidden id="S:1"><p>5 unread</p></div>, then $RS and $RC("B:0","S:0") swap it in',
  },
  {
    code: `// app/q1/page.tsx  (Weather, News: lesson)
export default function Feed() {
  return (
    <main>
      <h1>Feed</h1>
      <Suspense fallback={<p>Loading weather…</p>}>
        <Weather />
      </Suspense>
      <News />
    </main>
  )
}`,
    answer: 'http · ~2 s  200, and the first chunk already holds <p>Sunny, 21°</p> and <p>3 new stories</p>; no fallback is ever shown',
  },
  {
    code: `// app/q2/page.tsx  (Weather, News: lesson)
export default function Feed() {
  return (
    <main>
      <h1>Feed</h1>
      <Suspense fallback={<p>Loading…</p>}>
        <Weather />
        <News />
      </Suspense>
    </main>
  )
}`,
    answer: 'browser · ~0 s Loading… · ~1.3 s still Loading… · ~2 s Sunny, 21° and 3 new stories together',
  },
]
