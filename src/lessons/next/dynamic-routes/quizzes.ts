/**
 * Quiz code and answers: language-neutral. Each sample was built with Next.js 16.5.1 (`next build`),
 * served with `next start` and requested with curl in the order its last comment gives.
 */
export const quizzes = [
  {
    code: `// app/posts/[slug]/page.tsx
export function generateStaticParams() {
  return [{ slug: 'a' }]
}

export default async function Post({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  console.log('render', slug)
  return <h1>{slug}</h1>
}
// next start, then GET /posts/a, /posts/b, /posts/b`,
    answer: 'server · render b (once). Headers: a HIT · b MISS · b HIT',
  },
  {
    code: `// app/posts/[slug]/page.tsx
export const dynamicParams = false

export function generateStaticParams() {
  return [{ slug: 'a' }]
}

export default async function Post({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  console.log('render', slug)
  return <h1>{slug}</h1>
}
// next start, then GET /posts/b`,
    answer: 'http · 404 Not Found, and no render line',
  },
  {
    code: `// app/posts/[slug]/page.tsx
export function generateStaticParams() {
  return [{ slug: 'hello' }]
}

export default function Post({
  params,
}: {
  params: { slug: string }
}) {
  console.log('render', params.slug)
  return <h1>Post: {params.slug}</h1>
}
// next build`,
    answer: 'build · render undefined, and /posts/hello is prerendered as <h1>Post: </h1>',
  },
]
