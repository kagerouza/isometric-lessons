/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-pg.mjs, three times with identical
 * output; answers are stdout, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `const esbuild = require('esbuild')

// PR: "Build once in CI, deploy the same files
// to staging and prod." CI has prod settings.
const ci = { API_URL: 'https://api.shop.test' }
const bundle = esbuild.transformSync(
  \`fetch(API_URL + '/orders')\`,
  {
    define: { API_URL: JSON.stringify(ci.API_URL) },
    minify: true,
  },
).code

// QA places a test order on staging.
let sent
new Function('fetch', bundle)((u) => { sent = u })
console.log('staging order →', sent)`,
    answer: "staging order → https://api.shop.test/orders",
  },
  {
    code: `const vm = require('vm')

// Built once. Reads settings from /config.js,
// which the new prod server forgot to serve.
const bundle =
  \`fetch(window.__CONFIG__.apiUrl + '/orders')\`

try {
  vm.runInNewContext(bundle, {
    window: {},
    fetch: (u) => console.log('fetch', u),
  })
} catch (e) {
  console.log(e.constructor.name, e.message)
}`,
    answer: "TypeError Cannot read properties of undefined (reading 'apiUrl')",
  },
  {
    code: `const esbuild = require('esbuild')

const build = (src, define) => esbuild
  .transformSync(src, { define, minify: true })
  .code.includes('debug panel')

const atBuild = build(
  \`if (DEBUG) console.log('debug panel')\`,
  { DEBUG: 'false' },
)
const atRun = build(
  \`if (window.__CONFIG__.debug)
     console.log('debug panel')\`,
  {},
)
console.log('build time:', atBuild)
console.log('run time:', atRun)`,
    answer: "build time: false · run time: true",
  },
]
