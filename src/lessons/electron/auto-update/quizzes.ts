/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-electron.mjs (real Electron 39), three
 * times with identical output; answers are the printed lines without their prefixes, joined with " · ".
 */
export const quizzes = [
  {
    code: `// PR: "Verify the download: if its size matches
// the feed, it's the file we published."
const { app } = require('electron')
const crypto = require('crypto')

const hash = (buf) => crypto.createHash('sha512')
  .update(buf).digest('base64')
const published = Buffer.from('setup v1.5.0 signed')
const feed = {
  size: published.length,
  sha: hash(published),
}
// Same length, different bytes: a bad mirror,
// a proxy, or someone who wants in.
const got = Buffer.from('setup v1.5.0 EVIL!!')

app.whenReady().then(() => {
  console.log('size ok:', got.length === feed.size)
  console.log('sha512 ok:', hash(got) === feed.sha)
  app.quit()
})`,
    answer: "size ok: true · sha512 ok: false",
  },
  {
    code: `const { app } = require('electron')

let downloads = 0
const download = () => new Promise((done) =>
  setTimeout(() => done(downloads++), 20))

let state = 'idle'
async function check() {
  state = 'downloading'
  await download()
  state = 'downloaded'
}
async function guarded() {
  if (state !== 'idle') return
  await check()
}

app.whenReady().then(async () => {
  // The hourly timer fires as the user clicks
  // "Check for updates".
  await Promise.all([check(), check()])
  console.log('no guard:', downloads)
  state = 'idle'
  downloads = 0
  await Promise.all([guarded(), guarded()])
  console.log('with guard:', downloads)
  app.quit()
})`,
    answer: "no guard: 2 · with guard: 1",
  },
  {
    code: `const { app } = require('electron')

const current = '1.9.0'
const latest = '1.10.0'
const newer = (a, b) => {
  const x = a.split('.').map(Number)
  const y = b.split('.').map(Number)
  for (let i = 0; i < 3; i++)
    if (x[i] !== y[i]) return x[i] > y[i]
  return false
}

app.whenReady().then(() => {
  console.log('as strings:', latest > current)
  console.log('as numbers:', newer(latest, current))
  app.quit()
})`,
    answer: "as strings: false · as numbers: true",
  },
]
