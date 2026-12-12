/**
 * Quiz code and answers: language-neutral. Each sample was built and served with Next.js 16.5.1 using
 * the environment in its comments, and requested with curl; quiz 3 was also opened in headless Edge
 * (playwright-core) to read the DOM after hydration.
 */
export const quizzes = [
  {
    code: `// app/page.tsx
export default function Home() {
  return <p>key: {process.env.SECRET}</p>
}
// SECRET=one next build
// SECRET=two next start
// curl localhost:3000/`,
    answer: '<p>key: <!-- -->one</p>',
  },
  {
    code: `// app/Url.tsx
'use client'
export function Url() {
  return <p>{process.env.NEXT_PUBLIC_URL}</p>
}

// app/page.tsx
import { connection } from 'next/server'
import { Url } from './Url'

export default async function Page() {
  await connection()
  return <Url />
}
// NEXT_PUBLIC_URL=A next build
// NEXT_PUBLIC_URL=B next start
// curl localhost:3000/`,
    answer: '<p>A</p>',
  },
  {
    code: `// app/Url.tsx
'use client'

export function Url() {
  return <p>url: {process.env.API_URL}</p>
}

// app/page.tsx
import { Url } from './Url'

export default function Page() {
  return <Url />
}
// API_URL=https://hidden.example next build
// then: curl /, and open / in a browser`,
    answer:
      'curl: url: https://hidden.example · browser: React error #418 (hydration mismatch), then the paragraph reads "url: "',
  },
]
