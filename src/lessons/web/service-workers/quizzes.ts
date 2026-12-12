/**
 * Quiz code and answers: language-neutral. Each was run in headless Edge with scripts/check-web.mjs (served over
 * http://localhost, fresh profile, so always a first visit); answers are the logged output without the `log · `
 * prefix, lines joined with " · ". Each gave the same output over three runs.
 */
export const quizzes = [
  {
    code: `<script type="text/plain" data-file="sw.js">
  onfetch = (e) => e.respondWith(new Response('sw'))
</script>
<script>
  const sw = navigator.serviceWorker
  sw.register('/sw.js')
  sw.ready.then(async () => {
    console.log('controlled:', !!sw.controller)
    const res = await fetch('/x')
    console.log(res.status)
    done()
  })
</script>`,
    answer: 'controlled: false · 404',
  },
  {
    code: `<script type="text/plain" data-file="sw.js">
  const tick = () =>
    new Promise((r) => setTimeout(r))
  onactivate = (e) => e.waitUntil(clients.claim())
  onfetch = async (e) => {
    const { pathname } = new URL(e.request.url)
    if (pathname === '/late') await tick()
    e.respondWith(new Response('from sw'))
  }
</script>
<script>
  const sw = navigator.serviceWorker
  sw.register('/sw.js')
  sw.oncontrollerchange = async () => {
    for (const p of ['/now', '/late']) {
      const res = await fetch(p)
      const body = (await res.text()) || '-'
      console.log(p, res.status, body)
    }
    done()
  }
</script>`,
    answer: '/now 200 from sw · /late 404 -',
  },
  {
    code: `<script>
  (async () => {
    const cache = await caches.open('v1')
    await cache.put('/a', new Response('A'))
    const strict = await caches.match('/a?v=2')
    const loose = await caches.match('/a?v=2',
      { ignoreSearch: true })
    console.log(strict, await loose.text())
    done()
  })()
</script>`,
    answer: 'undefined A',
  },
]
