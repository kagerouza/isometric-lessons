import type { BaseStep } from '../../components/LessonPlayer'

/**
 * Equality and coercion as data. Each comparison is two lanes of values travelling through the stations of
 * the abstract equality algorithm (IsLooselyEqual) toward the compare station.
 * Verified in Node 20 (three runs, same output); the console below is copied from that run.
 */

export const code = `const log = console.log;
log(null == undefined, null == 0);
log('5' == 5, '5' === 5);
log(true == '1', 2 == true);
log([] == false);
const box = { valueOf() { return 42; } };
log(box == '42');
log(typeof null, typeof undefined);
log(NaN === NaN, Object.is(NaN, NaN));
log(0 === -0, Object.is(0, -0));
log(0.1 + 0.2 === 0.3, 0.1 + 0.2);
log(!!0, !!'', !!NaN, !![], !!'0', !!{});`

/** Stations of the algorithm, left to right. */
export const STATIONS = ['input', 'null?', 'bool→num', 'obj→prim', 'str→num', 'compare'] as const
export const IN = 0
export const NUL = 1
export const BOOL = 2
export const OBJ = 3
export const STR = 4
export const CMP = 5

/** A value as it left one station. The last mark of a lane is the value itself; earlier marks are its trail. */
export interface Mark {
  st: number
  label: string
}

export type ResultTone = 'micro' | 'webapi' | 'neutral'

export interface Step extends BaseStep {
  /** Left operand, right operand. */
  lanes: [Mark[], Mark[]]
  /** Which lane was converted this step (amber). */
  focus: (0 | 1)[]
  /** What this line printed, one plate per value. */
  results: { label: string; tone: ResultTone }[]
}

const T = { label: 'true', tone: 'micro' } as const
const F = { label: 'false', tone: 'webapi' } as const
const m = (st: number, label: string): Mark => ({ st, label })

const L1 = ['true false']
const L2 = [...L1, 'true false']
const L3 = [...L2, 'true false']
const L4 = [...L3, 'true']
const L5 = [...L4, 'true']
const L6 = [...L5, 'object undefined']
const L7 = [...L6, 'false true']
const L8 = [...L7, 'true false']
const L9 = [...L8, 'false 0.30000000000000004']
const L10 = [...L9, 'false false false true true true']

export const steps: Step[] = [
  {
    title: 'null only equals undefined',
    caption:
      'null == undefined is true by a special rule. null == 0 is false: the rule stops null at its own station. It is never converted to a number, so it equals nothing else.',
    line: 2,
    lanes: [
      [m(IN, 'null'), m(NUL, 'null')],
      [m(IN, '0'), m(NUL, '0')],
    ],
    focus: [0],
    results: [T, F],
    out: L1,
  },
  {
    title: 'A string meets a number',
    caption:
      "With ==, a string compared to a number is turned into a number first: '5' becomes 5, and 5 equals 5. === skips every station: the types differ, so the answer is false.",
    line: 3,
    lanes: [
      [m(IN, "'5'"), m(STR, '5'), m(CMP, '5')],
      [m(IN, '5'), m(CMP, '5')],
    ],
    focus: [0],
    results: [T, F],
    out: L2,
  },
  {
    title: 'Booleans become numbers first',
    caption:
      "A boolean never compares as a boolean. true becomes 1, then '1' becomes 1, and 1 == 1. That is also why 2 == true is false: true is 1, not 'anything truthy'.",
    line: 4,
    lanes: [
      [m(IN, 'true'), m(BOOL, '1'), m(CMP, '1')],
      [m(IN, "'1'"), m(STR, '1'), m(CMP, '1')],
    ],
    focus: [0, 1],
    results: [T, F],
    out: L3,
  },
  {
    title: '[] == false, one station at a time',
    caption:
      "false becomes 0. The array meets a number, so it is turned into a primitive: [].toString() is ''. The string meets a number: '' becomes 0. 0 == 0, so an empty array equals false.",
    line: 5,
    lanes: [
      [m(IN, '[]'), m(OBJ, "''"), m(STR, '0'), m(CMP, '0')],
      [m(IN, 'false'), m(BOOL, '0'), m(CMP, '0')],
    ],
    focus: [0, 1],
    results: [T],
    out: L4,
  },
  {
    title: 'Objects ask valueOf, then toString',
    caption:
      "An object compared to a primitive is asked for one. ToPrimitive calls valueOf first and toString if that returns an object. box gives 42; then '42' becomes 42 and they match.",
    line: 7,
    lanes: [
      [m(IN, 'box'), m(OBJ, '42'), m(CMP, '42')],
      [m(IN, "'42'"), m(STR, '42'), m(CMP, '42')],
    ],
    focus: [0],
    results: [T],
    out: L5,
  },
  {
    title: "typeof null says 'object'",
    caption:
      "typeof null is 'object', a bug from the first version of JavaScript that can never be fixed. To test for null, compare: x === null. x == null catches null and undefined together.",
    line: 8,
    lanes: [[m(IN, 'null')], [m(IN, 'undefined')]],
    focus: [0],
    results: [
      { label: 'object', tone: 'neutral' },
      { label: 'undefined', tone: 'neutral' },
    ],
    out: L6,
  },
  {
    title: 'NaN is not equal to itself',
    caption:
      'Both sides reach compare unchanged, and the number rules say NaN equals nothing, itself included. Object.is(NaN, NaN) is true: it asks "same value?", not "equal numbers?".',
    line: 9,
    lanes: [
      [m(IN, 'NaN'), m(CMP, 'NaN')],
      [m(IN, 'NaN'), m(CMP, 'NaN')],
    ],
    focus: [],
    results: [F, T],
    out: L7,
  },
  {
    title: '0 and -0',
    caption:
      'The number rules call 0 and -0 equal, so === says true. Object.is tells them apart. Use it only when the sign of zero or NaN matters; === is right everywhere else.',
    line: 10,
    lanes: [
      [m(IN, '0'), m(CMP, '0')],
      [m(IN, '-0'), m(CMP, '-0')],
    ],
    focus: [],
    results: [T, F],
    out: L8,
  },
  {
    title: '0.1 + 0.2 is not 0.3',
    caption:
      'No coercion here: numbers are binary floating point, and 0.1 and 0.2 have no exact binary form. Their sum is 0.30000000000000004. Compare money in integer cents, or within a tolerance.',
    line: 11,
    lanes: [
      [m(IN, '0.1 + 0.2'), m(CMP, '0.3…04')],
      [m(IN, '0.3'), m(CMP, '0.3')],
    ],
    focus: [0],
    results: [F, { label: '0.30000000000000004', tone: 'neutral' }],
    out: L9,
  },
  {
    title: 'Truthiness: only a short list is falsy',
    caption:
      "if (x) converts x to a boolean. Falsy: false, 0, -0, 0n, '', NaN, null, undefined. Everything else is truthy, including [], {} and the string '0'.",
    line: 12,
    lanes: [[], []],
    focus: [],
    results: [
      { label: '!!0 false', tone: 'webapi' },
      { label: "!!'' false", tone: 'webapi' },
      { label: '!!NaN false', tone: 'webapi' },
      { label: '!![] true', tone: 'micro' },
      { label: "!!'0' true", tone: 'micro' },
      { label: '!!{} true', tone: 'micro' },
    ],
    out: L10,
  },
]
