/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-pg.mjs (plain Node), three times with identical output; answers are stdout, lines joined with " · ". The server and the browser cache are modelled as functions.
 */
export const quizzes = [
  {
    code: `// The server, as files with their headers.
let files = {}
const deploy = (v, indexCache) => (files = {
  '/': { body: \`cart-\${v}.js\`, cache: indexCache },
  [\`/cart-\${v}.js\`]: { body: 'cart', cache: 1e9 },
})
// The browser's HTTP cache, with a fake clock.
let now = 0
const browser = new Map()
function get(path) {
  const hit = browser.get(path)
  if (hit && now < hit.until) return hit.body
  const f = files[path]
  if (!f) return '404'
  browser.set(path,
    { body: f.body, until: now + f.cache })
  return f.body
}

// PR: "Cache index.html for a day as well."
deploy('v1', 86400)
get('/')
now = 3600 // one hour later, after a deploy
deploy('v2', 86400)
const chunk = get('/')
console.log('page asks for', chunk)
console.log('cart:', get('/' + chunk))`,
    answer: "page asks for cart-v1.js · cart: 404",
  },
  {
    code: `// v2 renamed /api/cart to /api/basket, and every
// response says which build answered it.
const v2 = (req) => {
  const head = { 'x-build': 'v2' }
  if (req.path === '/api/basket')
    return { status: 200, head }
  return { status: 404, head }
}

// A tab opened before the deploy runs v1 code.
const tab = { build: 'v1' }
function call(path) {
  const res = v2({ path })
  const stale = res.head['x-build'] !== tab.build
  console.log(path, res.status, 'reload:', stale)
}
call('/api/cart')`,
    answer: "/api/cart 404 reload: true",
  },
  {
    code: `// What the server has after the deploy to v2.
const files = new Set(['/cart-v2.js'])
const page = {
  v1: '/cart-v1.js', v2: '/cart-v2.js' }
// A tab opened before the deploy.
let tab = { chunk: page.v1, reloaded: false }

function openCart() {
  const ok = files.has(tab.chunk)
  console.log('load', tab.chunk, ok ? 200 : 404)
  if (ok) return 'cart'
  if (tab.reloaded) return 'show error'
  // ChunkLoadError: reload once for the new page.
  console.log('reload')
  tab = { chunk: page.v2, reloaded: true }
  return openCart()
}
console.log(openCart())`,
    answer: "load /cart-v1.js 404 · reload · load /cart-v2.js 200 · cart",
  },
]
