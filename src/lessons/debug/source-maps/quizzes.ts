/**
 * Quiz code and answers: language-neutral. Each was run with real Node 26.15 (scripts/check-web.mjs); answers are stdout,
 * lines joined with " · ".
 */
export const quizzes = [
  {
    code: `// [bundle column, source "line:col"], sorted
const segs = [[1, '1:1'], [10, '1:10'], [15, '2:3'],
  [29, '2:20'], [34, '4:1']]

const lookup = (col) =>
  segs.find(([start]) => start <= col)[1]

console.log(lookup(29), lookup(36))`,
    answer: '1:1 1:1',
  },
  {
    code: `const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ' +
  'abcdefghijklmnopqrstuvwxyz0123456789+/'
function vlq(seg) {
  const out = []
  let n = 0, shift = 0
  for (const ch of seg) {
    const d = B64.indexOf(ch)
    n += (d & 31) << shift
    if (d & 32) { shift += 5; continue }
    out.push(n & 1 ? -(n >> 1) : n >> 1)
    n = shift = 0
  }
  return out
}
console.log(vlq('C'), vlq('D'), vlq('gB'))`,
    answer: '[ 1 ] [ -1 ] [ 16 ]',
  },
  {
    code: `process.setSourceMapsEnabled(true)
const Module = require('module')
const map = {
  version: 3,
  sources: ['src/user.js'],
  names: ['getName', 'data'],
  mappings: 'AAAA,SAASA,EAAQC,GACf,OAAOA,' +
    'EAAK,KAAK,KAEnBD,EAAQ',
}
const url = 'data:application/json;base64,' +
  Buffer.from(JSON.stringify(map)).toString('base64')
const min = 'function n(t){return t.user.name}n({})\\n' +
  '//# sourceMappingURL=' + url
const m = new Module('app.min.js')
m.filename = __dirname + '/app.min.js'
try {
  m._compile(min, m.filename)
} catch (err) {
  console.log(err.stack.split('\\n')[1].trim()
    .replace(/\\(.*[\\\\/]/, '('))
}`,
    answer: 'at getName (user.js:2:20)',
  },
]
