/**
 * Quiz code and answers: language-neutral. Each sample is the lesson's app with one change, built with
 * `next build` and served with `next start` (Next.js 16.5.1); browser steps driven with headless Edge.
 * Output copied verbatim (the `_rsc` query value is per build).
 */
export const quizzes = [
  {
    code: `// app/about/page.tsx: connection() removed
export default function About() {
  console.log('render About')
  return <h1>About</h1>
}

// then: load /, wait, click the About link.
// Which lines print in the next start terminal?`,
    answer: 'proxy GET / · render RootLayout · render Home · proxy GET /about · proxy GET /about (no render About)',
    explanation:
      'About is now ○ static: "render About" printed once, during next build. The two prefetches pass the proxy and bring back the prerendered payload, so the click makes no request at all and nothing renders.',
  },
  {
    code: `// the lesson's app, unchanged
// The tab is on /about after the soft navigation.
// Press reload. What does the server log?`,
    answer: 'proxy GET /about · render RootLayout · render About',
    explanation:
      'A reload is a document request with no RSC header and no state tree. The browser keeps nothing, so the server renders the whole path again, layout included, and answers with HTML.',
  },
  {
    code: `# the lesson's app, from a terminal
curl -s -i -L -H 'RSC: 1' localhost:3000/about

# What status lines come back, and which
# components render?`,
    answer:
      'HTTP/1.1 307 (location: /about?_rsc) · HTTP/1.1 200, Content-Type: text/x-component · server: proxy GET /about ×2 · render RootLayout · render About',
    explanation:
      'Without the _rsc query Next redirects first. The follow-up is answered with a payload, not HTML, but nothing said which segments the client holds, so RootLayout renders too. The router’s state-tree header is what lets it skip.',
  },
]
