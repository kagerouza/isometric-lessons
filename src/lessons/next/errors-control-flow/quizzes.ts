/**
 * Quiz code and answers: language-neutral. Each was built with `next build` and served with
 * `next start` (Next.js 16.5.1); statuses from curl, page text from headless Edge (playwright-core).
 * The digest differs per build, so it is shown as <digest>.
 */
export const quizzes = [
  {
    code: `// app/trap2/page.tsx
export default async function Trap2() {
  await connection()
  try {
    redirect('/posts/1')
  } catch (e) {
    unstable_rethrow(e)
    console.log('never printed')
  }
  return <h1>still here</h1>
}

// $ curl -i localhost:3000/trap2`,
    answer: '307 Temporary Redirect · location: /posts/1 (nothing logged)',
  },
  {
    code: `// app/shop/layout.tsx
export default async function Shop({ children }) {
  await connection()
  throw new Error('layout broke')
  return <section>{children}</section>
}

// app/shop/error.tsx
'use client'
export default function ShopError() {
  return <p>shop error.tsx</p>
}

// open /shop/cart (app/shop/cart/page.tsx exists)`,
    answer: '500 · "This page couldn’t load · A server error occurred. Reload to try again. · Reload · ERROR <digest>"',
  },
  {
    code: `// the lesson's app, minus one file:
// app/posts/not-found.tsx   (deleted)

// open /posts/2`,
    answer: '404 · "404 · This page could not be found."',
  },
]
