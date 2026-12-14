/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-electron.mjs (real Electron 39), three
 * times with identical output; answers are the printed lines without their prefixes, joined with " · ".
 */
export const quizzes = [
  {
    code: `// PR: "Startup fix: the sync engine is now lazy.
// We only import init() at the top."
const { app } = require('electron')
const { init } = require('./sync.js')

app.whenReady().then(() => {
  console.log('ready')
  init()
  app.quit()
})
// @file: sync.js
const engine = require('./engine.js')
exports.init = () => console.log('sync started')
exports.run = () => engine.go()
// @file: engine.js
console.log('loading engine')
exports.go = () => {}`,
    answer: "loading engine · ready · sync started",
  },
  {
    code: `const { app } = require('electron')

app.whenReady().then(() => {
  console.log('ready')
  app.quit()
})
console.log('top level')
require('./reports.js')
console.log('end of main.js')
// @file: reports.js
console.log('loading reports')`,
    answer: "top level · loading reports · end of main.js · ready",
  },
  {
    code: `const { app } = require('electron')

let calls = 0
const getCsv = () => {
  calls++
  return require('./csv.js')
}
app.whenReady().then(() => {
  for (let i = 0; i < 3; i++) getCsv().rows()
  console.log('calls:', calls)
  app.quit()
})
// @file: csv.js
console.log('loading csv')
exports.rows = () => 3`,
    answer: "loading csv · calls: 3",
  },
]
