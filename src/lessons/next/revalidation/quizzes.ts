/**
 * Quiz code and answers: language-neutral. Each quiz is the lesson's app/posts.ts (getPosts tagged 'posts',
 * db on globalThis) plus the code shown, built with `next build` and served with `next start` (Next.js 16.5.1);
 * quizzes 1 and 3 render `<p>{await getPosts()}</p>` on /. Requests were sent with fetch, the click in quiz 2
 * with headless Edge. Output copied verbatim.
 */
export const quizzes = [
  {
    code: `// app/hook/route.ts
export async function POST() {
  db.v++
  revalidateTag('posts', { expire: 0 })
  return Response.json({ v: db.v })
}
// then: GET / (HIT, posts v1), POST /hook,
// GET /, GET /`,
    answer:
      'http · POST /hook → 200 {"v":2} · server · run getPosts, db v2 · http · GET / → MISS · posts v2 · http · GET / → HIT · posts v2',
  },
  {
    code: `// app/page.tsx
export default async function Page() {
  async function addPost() {
    'use server'
    db.v++
    revalidateTag('posts', 'max')
  }
  return (
    <form action={addPost}>
      <p>{await getPosts()}</p><button>add</button>
    </form>
  )
}
// then: open / in a browser (posts v1), click add,
// then another visitor: GET /, GET /`,
    answer:
      'http · action → 200, payload carries no posts · browser · page still shows posts v1 · http · GET / → STALE · posts v1 · server · run getPosts, db v2 · http · GET / → HIT · posts v2',
  },
  {
    code: `// app/hook/route.ts
export async function POST() {
  db.v++
  updateTag('posts')
  return Response.json({ v: db.v })
}
// then: POST /hook, GET /`,
    answer:
      'server · ⨯ Error: updateTag can only be called from within a Server Action. To invalidate cache tags in Route Handlers or other contexts, use revalidateTag instead. … · http · POST /hook → 500 · http · GET / → HIT · posts v1',
  },
]
