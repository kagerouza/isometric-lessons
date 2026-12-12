/**
 * Quiz code and answers: language-neutral. Each was built with `next build`, served with
 * `next start` (Next.js 16.5.1) and requested with curl; server lines copied from the log.
 */
export const quizzes = [
  {
    code: `// the lesson's proxy.ts, unchanged
// $ curl -i localhost:3000/docs-v2

// Does proxy log anything?
// Which headers come back?`,
    answer: 'server · proxy /docs-v2 nodejs · http · 200 OK · x-proxy: hit',
  },
  {
    code: `// proxy.ts
export function proxy(req: NextRequest) {
  console.log('proxy', req.nextUrl.pathname)
}

export const config = {
  matcher: '/docs/:path*',
}

// GET /docs, /docs/a, /docs-v2, /old
// Which paths get logged?`,
    answer: 'proxy /docs · proxy /docs/a (not /docs-v2, not /old)',
  },
  {
    code: `// middleware.ts   (renamed from proxy.ts)
export function middleware(req: NextRequest) {
  const runtime = process.env.NEXT_RUNTIME
  console.log('proxy', req.nextUrl.pathname, runtime)
}

// $ next build && next start
// $ curl localhost:3000/old`,
    answer:
      'build · ⚠ The "middleware" file convention is deprecated. Please use "proxy" instead. · server · proxy /old edge',
  },
]
