/**
 * Quiz code and answers: language-neutral. Each sample was added to the lesson's app (root layout and
 * not-found.tsx as in the lesson), built with `next build`, served with `next start` (Next.js 16.5.1)
 * and loaded in headless Edge or with curl. Output copied verbatim; the error digest varies per build.
 */
export const quizzes = [
  {
    code: `// app/shop/layout.tsx  (as in the lesson)
// app/not-found.tsx    (as in the lesson)
// no app/shop/not-found.tsx

// app/shop/gone/page.tsx
import { notFound } from 'next/navigation'
export default function Gone() {
  notFound()
}

// GET /shop/gone: status, and what is on screen?`,
    answer: '404 · body: <h1>No such page</h1>, with no <nav>Shop</nav>',
    explanation:
      'notFound() throws up to the nearest not-found boundary. The only one comes from app/not-found.tsx and sits inside RootLayout but outside ShopLayout, so catching there replaces the shop layout too.',
  },
  {
    code: `// app/cart/layout.tsx
export default async function CartLayout({ children }) {
  await connection()
  throw new Error('cart layout broke')
}

// app/cart/error.tsx
'use client'
export default function CartError() {
  return <p>Cart error.tsx caught it</p>
}

// app/cart/page.tsx
export default function CartPage() {
  return <p>cart</p>
}

// GET /cart: what does the browser show?`,
    answer: '500 · “This page couldn’t load. A server error occurred. Reload to try again.”',
    explanation:
      'error.tsx wraps the children of the layout in the same folder, not the layout itself. The error goes up to the root, which has no error.tsx, so Next shows its built-in error page.',
  },
  {
    code: `// app/blog/layout.tsx
export default async function BlogLayout({ children }) {
  await connection()
  console.log('render BlogLayout')
  return <section>{children}</section>
}

// app/blog/page.tsx
export default function BlogPage() {
  console.log('render BlogPage')
  return <p>posts</p>
}

// GET /blog: in which order do the lines print?`,
    answer: 'render RootLayout · render NotFound · render BlogPage · render BlogLayout',
    explanation:
      'The page is not called from inside the layout: Next starts every segment’s component itself and slots the results together. BlogLayout waits on connection(), so the page logs first. Nesting is decided by the files, not by call order.',
  },
]
