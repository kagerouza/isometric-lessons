/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-rn.mjs (React Native 0.89 under Jest), three
 * times with identical output; answers are the printed lines, joined with " · ".
 */
export const quizzes = [
  {
    code: `// PR: "Moved the maps key out of the source into
// .env, so it isn't in the repo or the app."
import fs from 'fs'
import os from 'os'
import path from 'path'
import { execFileSync } from 'child_process'
import { transformSync } from 'esbuild'

// A release build: esbuild, then the real Hermes
// compiler. Returns the bundle's bytes.
const hermesc = path.join(path.dirname(
  require.resolve('react-native/package.json')),
  'sdks/hermesc/win64-bin/hermesc')
function build(src, define = {}) {
  const dir =
    fs.mkdtempSync(path.join(os.tmpdir(), 'a'))
  const js = path.join(dir, 'index.js')
  const out = path.join(dir, 'main.jsbundle')
  fs.writeFileSync(js,
    transformSync(src, { define }).code)
  execFileSync(hermesc,
    ['-O', '-emit-binary', '-out', out, js])
  const bytes = fs.readFileSync(out)
  fs.rmSync(dir, { recursive: true })
  return bytes
}

// .env (not committed):
//   EXPO_PUBLIC_MAPS_KEY=mk_live_42
const env = {
  'process.env.EXPO_PUBLIC_MAPS_KEY':
    JSON.stringify('mk_live_42'),
}
const app = \`const key =
  process.env.EXPO_PUBLIC_MAPS_KEY
fetch('https://maps.example', { headers: { key } })\`
const bundle = build(app, env)
console.log('key in bundle:',
  bundle.includes('mk_live_42'))`,
    answer: "key in bundle: true",
  },
  {
    code: `// PR: "The key is base64-encoded now, so nobody can
// find it in the app."
import fs from 'fs'
import os from 'os'
import path from 'path'
import { execFileSync } from 'child_process'
import { transformSync } from 'esbuild'

// A release build: esbuild, then the real Hermes
// compiler. Returns the bundle's bytes.
const hermesc = path.join(path.dirname(
  require.resolve('react-native/package.json')),
  'sdks/hermesc/win64-bin/hermesc')
function build(src, define = {}) {
  const dir =
    fs.mkdtempSync(path.join(os.tmpdir(), 'a'))
  const js = path.join(dir, 'index.js')
  const out = path.join(dir, 'main.jsbundle')
  fs.writeFileSync(js,
    transformSync(src, { define }).code)
  execFileSync(hermesc,
    ['-O', '-emit-binary', '-out', out, js])
  const bytes = fs.readFileSync(out)
  fs.rmSync(dir, { recursive: true })
  return bytes
}

const app = \`const key = atob('c2tfbGl2ZV80Mg==')
fetch('https://pay.example', { headers: { key } })\`
const bundle = build(app)
console.log('plain key:',
  bundle.includes('sk_live_42'))
// What a curious user does with its strings:
const b64 = bundle.toString('latin1')
  .match(/[A-Za-z0-9+/]{8,}={1,2}/g)
for (const s of b64) console.log(atob(s))`,
    answer: "plain key: false · sk_live_42",
  },
  {
    code: `import fs from 'fs'
import os from 'os'
import path from 'path'
import { execFileSync } from 'child_process'
import { transformSync } from 'esbuild'

// A release build: esbuild, then the real Hermes
// compiler. Returns the bundle's bytes.
const hermesc = path.join(path.dirname(
  require.resolve('react-native/package.json')),
  'sdks/hermesc/win64-bin/hermesc')
function build(src, define = {}) {
  const dir =
    fs.mkdtempSync(path.join(os.tmpdir(), 'a'))
  const js = path.join(dir, 'index.js')
  const out = path.join(dir, 'main.jsbundle')
  fs.writeFileSync(js,
    transformSync(src, { define }).code)
  execFileSync(hermesc,
    ['-O', '-emit-binary', '-out', out, js])
  const bytes = fs.readFileSync(out)
  fs.rmSync(dir, { recursive: true })
  return bytes
}

const tries = {
  comment: \`// key: sk_live_42
fetch('/api')\`,
  unused: \`const key = 'sk_live_42'
fetch('/api')\`,
  dev: \`if (__DEV__) console.log('sk_live_42')
fetch('/api')\`,
  flag: \`if (Date.now() < 0) fetch('/pay',
  { headers: { key: 'sk_live_42' } })
fetch('/api')\`,
}
const define = { __DEV__: 'false' }
for (const [name, src] of Object.entries(tries)) {
  const bytes = build(src, define)
  const has = bytes.includes('sk_live_42')
  console.log(name + ':', has)
}`,
    answer: "comment: false · unused: false · dev: false · flag: true",
  },
]
