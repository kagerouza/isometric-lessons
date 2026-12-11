import type { BaseStep } from '../../../components/LessonPlayer'

// Verified with scripts/check-ts.mjs (TypeScript 5.8, strict). The panel shows what tsc reports:
// the type of x at a line (from a ^? query) and the compiler errors.
export const code = `function describe(x: string | number | null) {
  if (x === null) {
    return String(x);
  }
  if (typeof x === 'string') {
    return x.toUpperCase();
  }
  return x.toFixed(2);
}

const r = describe(5);

function broken(x: string | number | null) {
  return x.toFixed(2);
}`

export type Member = 'str' | 'num' | 'nul'

/**
 * in: part of x's type here · focus: what the current check matches · out: excluded on this path
 * done: handled by a return, can't reach later lines · error: a member the code doesn't work for
 */
export type MemberState = 'in' | 'focus' | 'out' | 'done' | 'error'

export interface Step extends BaseStep {
  members: Record<Member, MemberState>
  /** What x is at this line, printed on the plate behind the members. */
  xType: string
}

const L1 = 'line 1 · x: string | number | null'
const L3 = 'line 3 · x: null'
const L5 = 'line 5 · x: string | number'
const L6 = 'line 6 · x: string'
const L8 = 'line 8 · x: number'
const L11 = 'line 11 · r: string'
const E1 = "line 14 · error TS18047: 'x' is possibly 'null'."
const E2 = "line 14 · error TS2339: Property 'toFixed' does not exist on type 'string | number'."

export const steps: Step[] = [
  {
    title: 'x starts as a union',
    caption: 'The parameter can hold any string, any number, or null. Until a check says otherwise, x could be any of the three.',
    line: 1,
    members: { str: 'in', num: 'in', nul: 'in' },
    xType: 'string | number | null',
    out: [L1],
  },
  {
    title: 'Check: x === null',
    caption: 'TypeScript reads the condition and asks which members could make it true. Only null can.',
    line: 2,
    members: { str: 'in', num: 'in', nul: 'focus' },
    xType: 'string | number | null',
    out: [L1],
  },
  {
    title: 'Inside the if, x is null',
    caption: 'In the true branch, string and number are ruled out. Hover x here and the editor says null.',
    line: 3,
    members: { str: 'out', num: 'out', nul: 'focus' },
    xType: 'null',
    out: [L1, L3],
  },
  {
    title: 'The branch returns',
    caption:
      'Every path through this if ends in return. So no null can reach the lines below it: TypeScript removes null from x for the rest of the function.',
    line: 4,
    members: { str: 'in', num: 'in', nul: 'done' },
    xType: 'string | number',
    out: [L1, L3],
  },
  {
    title: 'What reaches line 5',
    caption: 'x is now string | number. The typeof check asks the same question again: which members make it true?',
    line: 5,
    members: { str: 'focus', num: 'in', nul: 'done' },
    xType: 'string | number',
    out: [L1, L3, L5],
  },
  {
    title: 'Inside: x is a string',
    caption: 'Only string passes typeof x === \'string\', so x.toUpperCase() is allowed here. On number it would be an error.',
    line: 6,
    members: { str: 'focus', num: 'out', nul: 'done' },
    xType: 'string',
    out: [L1, L3, L5, L6],
  },
  {
    title: 'string returns too',
    caption: 'This branch also always returns, so string is gone from every line after it.',
    line: 7,
    members: { str: 'done', num: 'in', nul: 'done' },
    xType: 'number',
    out: [L1, L3, L5, L6],
  },
  {
    title: 'Only number is left',
    caption: 'No check for number was needed: it is the only member that can get here. x.toFixed(2) type-checks.',
    line: 8,
    members: { str: 'done', num: 'focus', nul: 'done' },
    xType: 'number',
    out: [L1, L3, L5, L6, L8],
  },
  {
    title: 'Every member handled',
    caption:
      'All three paths return a string, so TypeScript infers string as the return type without an annotation. r is a string.',
    line: 11,
    members: { str: 'done', num: 'done', nul: 'done' },
    xType: 'handled',
    out: [L1, L3, L5, L6, L8, L11],
  },
  {
    title: 'Without narrowing',
    caption: 'Same parameter, but no checks. x stays string | number | null all the way down.',
    line: 13,
    members: { str: 'in', num: 'in', nul: 'in' },
    xType: 'string | number | null',
    out: [L1, L3, L5, L6, L8, L11],
  },
  {
    title: 'Two errors',
    caption:
      'x.toFixed must work for every member. null has no properties at all, and string has no toFixed. number alone would be fine.',
    line: 14,
    members: { str: 'error', num: 'in', nul: 'error' },
    xType: 'string | number | null',
    out: [L1, L3, L5, L6, L8, L11, E1, E2],
  },
]
