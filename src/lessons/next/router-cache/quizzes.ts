/**
 * Quiz code and answers: language-neutral. Each listing was built into its own folder of the lesson's app
 * (Counter is the lesson's Counter.tsx), served with Next.js 16.5.1 `next start` and driven with headless
 * Edge (playwright-core), recording requests and the browser console.
 */
export const quizzes = [
  {
    code: `// app/q/layout.tsx
export default function Layout({ children }: Props) {
  return <section>
    <nav>
      <Link href="/q/a">A</Link>
      <Link href="/q/b">B</Link>
    </nav>
    {children}
  </section>
}

// app/q/a/page.tsx (b/page.tsx is the same)
export default function A() {
  return <Counter />
}
// then: on /q/a click the counter 3 times, B, then A`,
    answer: 'Counter: 0 · browser · Counter mounted ×3',
  },
  {
    code: `// app/q/page.tsx
export default function Page() {
  return (
    <Link href="/q/live" prefetch={true}>live</Link>
  )
}

// app/q/live/page.tsx
export default async function Live() {
  await connection()
  console.log('render live')
  return <p>live</p>
}
// then: load /q, wait a second, click live`,
    answer: 'server · render live (on load of /q) · click: no request',
  },
  {
    code: `// app/q/layout.tsx
export default function Layout({ children }: Props) {
  return <section>
    <nav>
      <a href="/q/a">A</a>
      <a href="/q/b">B</a>
    </nav>
    <Counter />
    {children}
  </section>
}
// then: on /q/a click the counter 3 times, then B`,
    answer: 'GET /q/b (document) · browser · Counter mounted · Counter: 0',
  },
]
