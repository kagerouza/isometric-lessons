import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with React Native 0.80's test setup under Jest (`node scripts/check-rn-lesson.mjs src/lessons/rn/storage-and-secrets`).
 * AsyncStorage and the Keychain are modelled (neither library is installed): the model AsyncStorage writes plain JSON
 * into the app's folder, as the real one does. The build is real: esbuild inlines the EXPO_PUBLIC_ variable and React
 * Native's own Hermes compiler (hermesc -O, as a release build) makes the bytecode bundle. Output identical over three
 * runs.
 */
export const code = `import fs from 'fs'
import os from 'os'
import path from 'path'
import { execFileSync } from 'child_process'
import { transformSync } from 'esbuild'

// AsyncStorage, modelled: like the real one, it
// writes plain JSON into the app's folder.
let app
const AsyncStorage = {
  async setItem(k, v) {
    fs.writeFileSync(path.join(app, 'storage.json'),
      JSON.stringify({ [k]: v }))
  },
}
// Keychain / Keystore, modelled: the OS encrypts
// it and keeps it outside the app's files.
const Keychain = { async setItem() {} }

// The release build: esbuild inlines EXPO_PUBLIC_
// variables, then the real Hermes compiler runs.
const hermesc = path.join(path.dirname(
  require.resolve('react-native/package.json')),
  'sdks/hermesc/win64-bin/hermesc')
const define = {
  'process.env.EXPO_PUBLIC_PAY_KEY':
    JSON.stringify('sk_live_42'),
}
function build(src) {
  const js = path.join(app, 'index.js')
  fs.writeFileSync(js,
    transformSync(src, { define }).code)
  execFileSync(hermesc, ['-O', '-emit-binary',
    '-out', path.join(app, 'main.jsbundle'), js])
  fs.rmSync(js)
}

// Sign in and build, then read the app's files as
// anyone with a backup or the app download can.
async function run(store, src) {
  app = fs.mkdtempSync(path.join(os.tmpdir(), 'a'))
  await store.setItem('token', 'tok_ana_7f3')
  build(src)
  const all = fs.readdirSync(app).map((f) =>
    fs.readFileSync(path.join(app, f)))
  const has = (s) => all.some((f) => f.includes(s))
  console.log('token readable:', has('tok_ana_7f3'))
  console.log('key in bundle:', has('sk_live_42'))
  fs.rmSync(app, { recursive: true })
}

console.log('--- as written')
await run(AsyncStorage, \`const key =
  process.env.EXPO_PUBLIC_PAY_KEY
fetch('https://pay.example', { headers: { key } })\`)
console.log('--- fixed')
await run(Keychain, \`fetch('/api/charge')\`)`

/** One plate in the scene. */
export interface Plate {
  id: string
  label: string
  /** run: running now · held: at rest · ok: kept safe, the fix · lost: readable by anyone with the files · off: not there */
  state: 'run' | 'held' | 'ok' | 'lost' | 'off'
}

export interface Step extends BaseStep {
  left: Plate[]
  mid: Plate[]
  right: Plate[]
}

const OUT = [
  "--- as written",
  "token readable: true",
  "key in bundle: true",
  "--- fixed",
  "token readable: false",
  "key in bundle: false",
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state']): Plate => ({ id, label, state })

const token = (state: Plate['state'] = 'held') => p('token', 'tok_ana_7f3', state)
const envKey = (state: Plate['state'] = 'held') => p('key', 'EXPO_PUBLIC_', state)
const storage = (state: Plate['state'], label = 'storage.json') => p('storage', label, state)
const bundle = (state: Plate['state'], label = 'main.jsbundle') => p('bundle', label, state)

export const steps: Step[] = [
  {
    title: 'Sign in, keep the token',
    caption:
      'The user signs in and the app gets a session token. It has to survive a restart, so the code saves it with AsyncStorage, the usual key-value store.',
    line: 42,
    left: [token('run')],
    mid: [p('store', 'AsyncStorage', 'run')],
    right: [],
    out: upTo(1),
  },
  {
    title: 'AsyncStorage is a plain file',
    caption:
      'AsyncStorage writes JSON into the app’s folder; the real one uses a file on iOS and SQLite on Android. Nothing is encrypted: the token sits there as text.',
    line: 12,
    left: [token()],
    mid: [p('store', 'AsyncStorage', 'run')],
    right: [storage('lost', 'storage.json')],
    out: upTo(1),
  },
  {
    title: 'A key in an env variable',
    caption:
      'The payment call needs an API key. It comes from EXPO_PUBLIC_PAY_KEY in .env, so it is not in the source code or the repository.',
    line: 54,
    left: [token(), envKey('run')],
    mid: [],
    right: [storage('held')],
    out: upTo(1),
  },
  {
    title: 'The build inlines it',
    caption:
      'A variable the app reads at runtime has to be in the app. The bundler replaces process.env.EXPO_PUBLIC_PAY_KEY with the string "sk_live_42" in the JavaScript it ships.',
    line: 32,
    left: [token(), envKey()],
    mid: [p('esbuild', 'esbuild', 'run'), p('inlined', '"sk_live_42"', 'lost')],
    right: [storage('held')],
    out: upTo(1),
  },
  {
    title: 'Hermes keeps the string',
    caption:
      'React Native’s real Hermes compiler turns the JavaScript into bytecode. Bytecode is not encryption: string literals go into a string table, as they were.',
    line: 34,
    left: [token(), envKey()],
    mid: [p('hermesc', 'hermesc -O', 'run'), p('inlined', '"sk_live_42"', 'lost')],
    right: [storage('held'), bundle('lost')],
    out: upTo(1),
  },
  {
    title: 'Anyone with the files can read both',
    caption:
      'Search the app’s files the way anyone with a phone backup, a rooted phone or the downloaded app can: the token is readable, and the key is in the bundle.',
    line: 48,
    left: [token(), envKey()],
    mid: [],
    right: [storage('lost', 'token: true'), bundle('lost', 'key: true')],
    out: upTo(3),
  },
  {
    title: 'Tokens go in the Keychain',
    caption:
      'The fix for the token: the Keychain on iOS and the Keystore on Android, through a library such as expo-secure-store or react-native-keychain. The OS encrypts it outside the app’s files.',
    line: 57,
    left: [token('run')],
    mid: [p('store', 'Keychain', 'ok')],
    right: [],
    out: upTo(4),
  },
  {
    title: 'Keys stay on your server',
    caption:
      'The fix for the key: the app calls your own server, which holds the key and calls the payment provider. The bundle only contains the path /api/charge.',
    line: 57,
    left: [token(), p('key', '/api/charge', 'ok')],
    mid: [p('store', 'Keychain', 'ok'), p('hermesc', 'hermesc -O', 'run')],
    right: [bundle('held')],
    out: upTo(4),
  },
  {
    title: 'Nothing readable',
    caption: 'The same search finds neither: no token in the app’s files, no key in the bundle.',
    line: 48,
    left: [token(), p('key', '/api/charge', 'ok')],
    mid: [p('store', 'Keychain', 'ok')],
    right: [storage('off', 'token: false'), bundle('ok', 'key: false')],
    out: upTo(6),
  },
  {
    title: 'PUBLIC means public',
    caption:
      'Expo names these variables EXPO_PUBLIC_ for a reason: everything in the bundle ships to every user. Only keys meant to be public belong there, restricted by app or domain.',
    line: 54,
    left: [token(), p('key', '/api/charge', 'ok')],
    mid: [],
    right: [bundle('ok', 'key: false')],
    out: upTo(6),
  },
]
