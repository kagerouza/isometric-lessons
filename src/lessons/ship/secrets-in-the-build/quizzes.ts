/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-pg.mjs (real esbuild and Vite builds),
 * three times with identical output; answers are stdout, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `import { build } from 'vite'
import fs from 'fs'
import os from 'os'
import path from 'path'

// PR: "Only VITE_ variables reach the browser,
// so the payment key is safe now."
const dir = fs.mkdtempSync(os.tmpdir() + '/t-')
const put = (f, s) =>
  fs.writeFileSync(path.join(dir, f), s)
put('.env', [
  'VITE_API_URL=https://api.shop.test',
  'VITE_STRIPE_SECRET=sk_live_42',
  'DB_PASSWORD=hunter2',
].join('\\n'))
put('index.html',
  '<script type="module" src="/main.js"></script>')
put('main.js', \`const e = import.meta.env
fetch(e.VITE_API_URL, {
  headers: { key: e.VITE_STRIPE_SECRET },
})\`)

const res = await build({
  root: dir,
  logLevel: 'silent',
  build: { write: false },
})
const js = res.output.find((f) => f.code).code
console.log('key:', js.includes('sk_live_42'))
console.log('password:', js.includes('hunter2'))
fs.rmSync(dir, { recursive: true })`,
    answer: "key: true · password: false",
  },
  {
    code: `const esbuild = require('esbuild')
const fs = require('fs')
const os = require('os')
const path = require('path')

const dir = fs.mkdtempSync(os.tmpdir() + '/t-')
const put = (f, s) =>
  fs.writeFileSync(path.join(dir, f), s)
// One config module, shared by server and client.
put('config.js', \`export const config = {
  apiUrl: 'https://api.shop.test',
  dbPassword: 'hunter2',
}\`)
// The client only uses apiUrl.
put('main.js', \`import { config } from './config.js'
fetch(config.apiUrl + '/orders')\`)

const out = esbuild.buildSync({
  entryPoints: [\`\${dir}/main.js\`],
  bundle: true,
  minify: true,
  write: false,
}).outputFiles[0].text
console.log('password:', out.includes('hunter2'))
fs.rmSync(dir, { recursive: true })`,
    answer: "password: true",
  },
  {
    code: `const esbuild = require('esbuild')

const app = \`let key = 'none'
if (process.env.NODE_ENV !== 'production') {
  key = 'sk_test_9' // a test key, for local runs
}
fetch('/api/orders', { headers: { key } })\`

const NODE_ENV = JSON.stringify('production')
const out = esbuild.transformSync(app, {
  define: { 'process.env.NODE_ENV': NODE_ENV },
  minify: true,
}).code
console.log('test key:', out.includes('sk_test_9'))
console.log(out.trim())`,
    answer: "test key: false · let key=\"none\";fetch(\"/api/orders\",{headers:{key}});",
  },
]
