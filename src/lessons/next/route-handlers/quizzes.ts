/**
 * Quiz code and answers: language-neutral. The three files were built together with Next.js 16.5.1
 * (default next.config), served with `next start` and requested with curl as each last comment says.
 */
export const quizzes = [
  {
    code: `// app/api/hi/route.ts
export const dynamic = 'force-static'

export function GET(req: Request) {
  const q = new URL(req.url).searchParams
  return Response.json({ hi: q.get('name') })
}
// curl 'localhost:3000/api/hi?name=Ada'`,
    answer: '{"hi":null} (with x-nextjs-cache: HIT)',
  },
  {
    code: `// app/api/ping/route.ts
export function GET() {
  return Response.json({ pong: true })
}
// curl -i -X POST localhost:3000/api/ping`,
    answer: 'HTTP/1.1 405 Method Not Allowed',
  },
  {
    code: `// app/api/ver/route.ts
export function GET() {
  return Response.json({ v: 1 })
}
// next build: which symbol does /api/ver get?`,
    answer: 'ƒ /api/ver',
  },
]
