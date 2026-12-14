/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-electron.mjs (real Electron 39), three
 * times with identical output; answers are the printed lines without their prefixes, joined with " · ".
 */
export const quizzes = [
  {
    code: `// PR: "Settings live next to the app. If saving
// fails we keep the defaults, so it never crashes."
const { app } = require('electron')
const fs = require('fs')
const path = require('path')

const file = path.join(__dirname, 'settings.json')
const save = (s) => {
  try {
    fs.writeFileSync(file, JSON.stringify(s))
  } catch {}
}
const load = () => JSON.parse(fs.readFileSync(file))

app.whenReady().then(() => {
  save({ theme: 'dark' }) // the installer's default
  fs.chmodSync(file, 0o444) // installed: read-only
  save({ theme: 'light' }) // the user picks light
  console.log('after restart:', load().theme)
  fs.chmodSync(file, 0o644)
  app.quit()
})`,
    answer: "after restart: dark",
  },
  {
    code: `const { app } = require('electron')
const fs = require('fs')
const path = require('path')

app.whenReady().then(() => {
  const data = app.getPath('userData')
  const dir = path.join(data, 'drafts')
  const file = path.join(dir, 'note.txt')
  try {
    fs.writeFileSync(file, 'hello')
  } catch (e) {
    console.log('first try:', e.code)
  }
  fs.mkdirSync(dir, { recursive: true })
  fs.writeFileSync(file, 'hello')
  const text = fs.readFileSync(file, 'utf8')
  console.log('second try:', text)
  app.quit()
})`,
    answer: "first try: ENOENT · second try: hello",
  },
  {
    code: `const { app } = require('electron')

app.whenReady().then(() => {
  const data = app.getPath('userData')
  console.log(app.getPath('sessionData') === data)
  console.log(app.getPath('logs'))
  app.quit()
})`,
    answer: "true · <userData>\\logs",
  },
]
