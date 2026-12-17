import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real Node 26.15 (`node source-maps.js`, or `node scripts/check-web-lesson.mjs src/lessons/debug/source-maps`).
 * Output copied verbatim. The mappings were made for this lesson from the original file below; V8 reports the
 * failing property access at column 29 (1-based) of the bundle.
 *
 *   src/user.js
 *   1  function getName(data) {
 *   2    return data.user.name
 *   3  }
 *   4  getName({})
 */
export const code = `// A one-line bundle and its source map.
const min = 'function n(t){return t.user.name}n({})'
const map = {
  sources: ['src/user.js'],
  names: ['getName', 'data'],
  mappings: 'AAAA,SAASA,EAAQC,GACf,OAAOA,' +
    'EAAK,KAAK,KAEnBD,EAAQ',
}
const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ' +
  'abcdefghijklmnopqrstuvwxyz0123456789+/'
// Base64 VLQ: 5 bits per digit, +32 = more digits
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
// Every number is a delta from the segment before
const p = [0, 0, 0, 0, 0]
const segs = map.mappings.split(',').map((s) => {
  const d = vlq(s)
  d.forEach((x, i) => (p[i] += x))
  const name = d.length > 4 ? map.names[p[4]] : ''
  return [p[0] + 1, p[2] + 1, p[3] + 1, name]
})
console.log('SAASA =', vlq('SAASA'), segs[1])
try {
  require('vm').runInThisContext(min,
    { filename: 'app.min.js' })
} catch (err) {
  console.log(err.message)
  const col = +err.stack.match(/js:1:(\\d+)/)[1]
  const [, l, c] = segs.findLast((s) => s[0] <= col)
  console.log(\`min 1:\${col} → src \${l}:\${c}\`)
}`

/** One mapping segment: a token in the bundle, its VLQ text, and the source position it decodes to. */
export interface Seg {
  token: string
  vlq: string
  /** 1-based generated column in the bundle. */
  col: number
  /** "line:col" in src/user.js, 1-based, plus the original name if the segment has one. */
  src: string
}

export const SEGS: Seg[] = [
  { token: 'function', vlq: 'AAAA', col: 1, src: '1:1' },
  { token: 'n', vlq: 'SAASA', col: 10, src: '1:10 getName' },
  { token: 't', vlq: 'EAAQC', col: 12, src: '1:18 data' },
  { token: 'return', vlq: 'GACf', col: 15, src: '2:3' },
  { token: 't', vlq: 'OAAOA', col: 22, src: '2:10 data' },
  { token: 'user', vlq: 'EAAK', col: 24, src: '2:15' },
  { token: 'name', vlq: 'KAAK', col: 29, src: '2:20' },
  { token: 'n', vlq: 'KAEnBD', col: 34, src: '4:1 getName' },
  { token: '{}', vlq: 'EAAQ', col: 36, src: '4:9' },
]

export interface Step extends BaseStep {
  /** How many rows are on the floor: 1 bundle, 2 + mappings, 3 + source positions. */
  rows: 1 | 2 | 3
  /** The segment this step is about (amber), with an arrow down its column. */
  focus?: number
  /** Segments ruled out by the lookup (slate). */
  ruledOut?: number[]
  /** The bundle token where the error happened (coral, ringed). */
  threw?: number
  /** The source position the lookup lands on (green). */
  found?: number
}

const O1 = "SAASA = [ 9, 0, 0, 9, 0 ] [ 10, 1, 10, 'getName' ]"
const O2 = "Cannot read properties of undefined (reading 'name')"
const O3 = 'min 1:29 → src 2:20'

export const steps: Step[] = [
  {
    title: 'The bundle is one line',
    caption:
      'A minifier turned four lines into one and renamed getName to n and data to t. An error in it says app.min.js:1:29: a column in a line nobody wrote.',
    line: 2,
    rows: 1,
    out: [],
  },
  {
    title: 'The map is a list of segments',
    caption:
      'mappings is a comma-separated list, one segment per token that maps back. Each segment starts at a column in the bundle and records where that token came from.',
    line: 6,
    rows: 2,
    out: [],
  },
  {
    title: 'A segment is base64 VLQ',
    caption:
      'Each letter is a base64 digit: 5 bits of value and a bit saying more digits follow. S is 18; its lowest bit is the sign, so S means +9. A means 0.',
    line: 19,
    rows: 2,
    focus: 1,
    out: [],
  },
  {
    title: 'Five numbers, all deltas',
    caption:
      'SAASA decodes to [9, 0, 0, 9, 0]: bundle column, source file, source line, source column, name. Each is relative to the previous segment, which keeps the map small.',
    line: 28,
    rows: 2,
    focus: 1,
    out: [],
  },
  {
    title: 'Running sums give positions',
    caption:
      'Adding the deltas up turns every segment into an absolute position. Segment 1 says: bundle column 10 is line 1, column 10 of src/user.js, and its real name is getName.',
    line: 32,
    rows: 3,
    focus: 1,
    out: [O1],
  },
  {
    title: 'The bundle throws',
    caption:
      'Running the bundle fails: {} has no user, so reading .name throws. The stack says app.min.js:1:29. That is all a production error report contains.',
    line: 37,
    rows: 3,
    threw: 6,
    out: [O1, O2],
  },
  {
    title: 'Find the segment',
    caption:
      'The lookup takes the last segment that starts at or before column 29. Segments after it start later, so they cannot contain the failing token.',
    line: 39,
    rows: 3,
    threw: 6,
    ruledOut: [7, 8],
    focus: 6,
    out: [O1, O2],
  },
  {
    title: 'Back to your line',
    caption:
      'Segment KAAK points at line 2, column 20 of src/user.js: the .name in data.user.name. That is the line to read, with data.user as the value that was undefined.',
    line: 40,
    rows: 3,
    threw: 6,
    ruledOut: [7, 8],
    found: 6,
    out: [O1, O2, O3],
  },
  {
    title: 'Tools do this for every frame',
    caption:
      'DevTools, Sentry and node --enable-source-maps run this lookup for every frame in a trace. Without the .map file, or with a stale one, you only get columns in one long line.',
    rows: 3,
    found: 6,
    out: [O1, O2, O3],
  },
]
