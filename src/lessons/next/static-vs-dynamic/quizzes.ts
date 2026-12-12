/**
 * Quiz code and answers: language-neutral. Each quiz was saved as an app (plus a plain root layout),
 * built and served with Next.js 16.5.1 (default config). Output copied verbatim; {n} is a random number.
 */
export const quizzes = [
  {
    code: `// app/rand/page.tsx
export default function Rand() {
  const n = Math.floor(Math.random() * 1000)
  console.log('render /rand', n)
  return <p>lucky number {n}</p>
}
// then: next build, next start, GET /rand twice`,
    answer: 'build · ○ /rand (build log: render /rand {n}) · both requests show the same {n}, no server log',
  },
  {
    code: `// app/shop/layout.tsx
import { headers } from 'next/headers'
export default async function ShopLayout({
  children,
}: LayoutProps<'/shop'>) {
  const ua = (await headers()).get('user-agent')
  console.log('layout', ua)
  return <section>{children}</section>
}

// app/shop/about/page.tsx
export default function About() {
  console.log('render /shop/about')
  return <p>About us</p>
}
// then: build, start, curl -A curl/8 /shop/about`,
    answer: 'build · ƒ /shop/about (and the build log still shows render /shop/about) · per request: render /shop/about, layout curl/8',
  },
  {
    code: `// app/lazy/page.tsx
export default function Lazy({
  searchParams,
}: PageProps<'/lazy'>) {
  console.log('render /lazy')
  return <p>never reads searchParams</p>
}`,
    answer: 'build · ○ /lazy (build log: render /lazy)',
  },
]
