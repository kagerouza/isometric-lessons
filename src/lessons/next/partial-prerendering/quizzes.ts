/**
 * Quiz code and answers: language-neutral. Each quiz was its own app with next.config.ts =
 * { cacheComponents: true } and a plain root layout, built with Next.js 16.5.1. Output copied verbatim
 * (first line of each error; the full messages also list ways to fix it).
 */
export const quizzes = [
  {
    code: `// app/product/page.tsx  (cacheComponents: true)
async function Price() {
  'use cache'
  await new Promise((r) => setTimeout(r, 500))
  return <p>Price: $49</p>
}

export default function Product() {
  return (
    <main>
      <h1>Desk lamp</h1>
      <Price />
    </main>
  )
}`,
    answer: 'build · └ ○ /product            15m      1y',
  },
  {
    code: `// app/product/page.tsx  (cacheComponents: true)
async function Price() {
  await new Promise((r) => setTimeout(r, 500))
  return <p>Price: $49</p>
}

export default function Product() {
  return (
    <main>
      <h1>Desk lamp</h1>
      <Price />
    </main>
  )
}`,
    answer: 'build · Error: Route "/product": Next.js encountered uncached or runtime data during prerendering.',
  },
  {
    code: `// app/product/page.tsx  (cacheComponents: true)
export default function Product() {
  return (
    <main>
      <h1>Desk lamp</h1>
      <p>Rendered at {new Date().toISOString()}</p>
    </main>
  )
}`,
    answer: 'build · Error: Route "/product": Next.js encountered the unstable value `new Date()` while prerendering.',
  },
]
