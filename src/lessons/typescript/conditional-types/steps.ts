import type { BaseStep } from '../../../components/LessonPlayer'

// Verified with scripts/check-ts.mjs (TypeScript 5.8, strict). Each panel line is the type tsc
// computes for the alias application on that line (a ^? query on the type reference).
export const code = `type IsString<T> = T extends string ? true : false;

type A = IsString<'hi'>;
type B = IsString<42>;
type C = IsString<string | number>;

type ToArray<T> = T extends unknown ? T[] : never;
type D = ToArray<string | number>;

type NoDist<T> = [T] extends [string] ? true : false;
type E = NoDist<string | number>;

type F = IsString<never>;
type G = NoDist<never>;

type NonNull<T> =
  T extends null | undefined ? never : T;
type H = NonNull<string | null | undefined>;`

/** in: waiting in the input row · test: on the fork, being checked · true / false: sent to that branch */
export type Where = 'in' | 'test' | 'true' | 'false'

/** type: a member of the input · focus: evaluated now · ok: a branch result · drop: became never, removed */
export type Tone = 'type' | 'focus' | 'ok' | 'drop'

export interface Member {
  /** Stable across steps so a member can move from the input row to a branch. */
  id: string
  label: string
  where: Where
  tone: Tone
  /** A wrapped [T] is one wide block. */
  wide?: boolean
}

export interface Step extends BaseStep {
  /** The condition printed on the fork plate. */
  test: string
  testActive: boolean
  members: Member[]
  /** The type the whole conditional produces, printed on the result plate ('' = not yet). */
  result: string
  resultTone: 'idle' | 'focus' | 'ok'
}

const L3 = "line 3 · IsString<'hi'>: true"
const L4 = 'line 4 · IsString<42>: false'
const L5 = 'line 5 · IsString<string | number>: boolean'
const L8 = 'line 8 · ToArray<string | number>: string[] | number[]'
const L11 = 'line 11 · NoDist<string | number>: false'
const L13 = 'line 13 · IsString<never>: never'
const L14 = 'line 14 · NoDist<never>: true'
const L18 = 'line 18 · NonNull<string | null | undefined>: string'

const IS_STRING = 'T extends string ?'
const WRAPPED = '[T] extends [string] ?'
const m = (id: string, label: string, where: Where, tone: Tone, wide = false): Member => ({ id, label, where, tone, wide })

export const steps: Step[] = [
  {
    title: 'A type with a fork in it',
    caption:
      'IsString<T> asks one question about T: is it assignable to string? A yes goes down the true branch and produces true; a no goes down the false branch and produces false.',
    line: 1,
    test: IS_STRING,
    testActive: false,
    members: [],
    result: '',
    resultTone: 'idle',
    out: [],
  },
  {
    title: "Feed it 'hi'",
    caption: "TypeScript substitutes T = 'hi' and runs the check. The literal 'hi' is a subtype of string.",
    line: 3,
    test: IS_STRING,
    testActive: true,
    members: [m('hi', "'hi'", 'test', 'focus')],
    result: '',
    resultTone: 'idle',
    out: [],
  },
  {
    title: "'hi' takes the true branch",
    caption: 'The check passes, so the whole conditional resolves to the true branch: A is the type true.',
    line: 3,
    test: IS_STRING,
    testActive: false,
    members: [m('hi', 'true', 'true', 'ok')],
    result: 'true',
    resultTone: 'ok',
    out: [L3],
  },
  {
    title: '42 takes the false branch',
    caption: '42 is not assignable to string, so B resolves to false. One input, one check, one branch.',
    line: 4,
    test: IS_STRING,
    testActive: false,
    members: [m('n42', 'false', 'false', 'ok')],
    result: 'false',
    resultTone: 'ok',
    out: [L3, L4],
  },
  {
    title: 'A union goes in',
    caption:
      'T is a naked type parameter on the left of extends, so the conditional is distributive. TypeScript splits string | number and checks each member on its own.',
    line: 5,
    test: IS_STRING,
    testActive: true,
    members: [m('str', 'string', 'in', 'focus'), m('num', 'number', 'in', 'focus')],
    result: '',
    resultTone: 'idle',
    out: [L3, L4],
  },
  {
    title: 'Member by member',
    caption:
      'string goes true, number goes false. The results are joined back into a union: true | false, which TypeScript prints as boolean.',
    line: 5,
    test: IS_STRING,
    testActive: false,
    members: [m('str', 'true', 'true', 'ok'), m('num', 'false', 'false', 'ok')],
    result: 'boolean',
    resultTone: 'ok',
    out: [L3, L4, L5],
  },
  {
    title: 'Distribution maps a union',
    caption:
      'extends unknown is always true, so this is just a loop over members. Each one becomes its own array: string[] | number[], not (string | number)[].',
    line: 8,
    test: 'T extends unknown ?',
    testActive: false,
    members: [m('str', 'string[]', 'true', 'ok'), m('num', 'number[]', 'true', 'ok')],
    result: 'string[] | number[]',
    resultTone: 'ok',
    out: [L3, L4, L5, L8],
  },
  {
    title: 'Wrap T to stop it',
    caption:
      '[T] is no longer a naked type parameter, so nothing is split. The union enters the check as one block: is [string | number] assignable to [string]?',
    line: 11,
    test: WRAPPED,
    testActive: true,
    members: [m('wrap', '[string|number]', 'test', 'focus', true)],
    result: '',
    resultTone: 'idle',
    out: [L3, L4, L5, L8],
  },
  {
    title: 'One check, one answer',
    caption: 'number is not a string, so the whole union fails as one: E is false, not boolean.',
    line: 11,
    test: WRAPPED,
    testActive: false,
    members: [m('wrap', 'false', 'false', 'ok', true)],
    result: 'false',
    resultTone: 'ok',
    out: [L3, L4, L5, L8, L11],
  },
  {
    title: 'never is an empty union',
    caption:
      'Distribution runs the check once per member. never has no members, so the check never runs and the result is the empty union: never. Not true, not false.',
    line: 13,
    test: IS_STRING,
    testActive: false,
    members: [],
    result: 'never',
    resultTone: 'ok',
    out: [L3, L4, L5, L8, L11, L13],
  },
  {
    title: 'Wrapped, never is checked',
    caption: '[never] is a real one-element tuple type, and never is assignable to everything. So [never] extends [string] holds: G is true.',
    line: 14,
    test: WRAPPED,
    testActive: false,
    members: [m('wnever', 'true', 'true', 'ok', true)],
    result: 'true',
    resultTone: 'ok',
    out: [L3, L4, L5, L8, L11, L13, L14],
  },
  {
    title: 'Filtering a union',
    caption:
      'NonNull sends null and undefined to never and keeps everything else as it is. Three members go in, each checked on its own.',
    line: 17,
    test: 'T extends null|undefined ?',
    testActive: true,
    members: [m('s', 'string', 'in', 'focus'), m('nul', 'null', 'in', 'focus'), m('und', 'undefined', 'in', 'focus')],
    result: '',
    resultTone: 'idle',
    out: [L3, L4, L5, L8, L11, L13, L14],
  },
  {
    title: 'never vanishes from a union',
    caption:
      'null and undefined become never; string stays string. string | never | never collapses to string. The built-in Exclude works exactly this way.',
    line: 18,
    test: 'T extends null|undefined ?',
    testActive: false,
    members: [m('nul', 'never', 'true', 'drop'), m('und', 'never', 'true', 'drop'), m('s', 'string', 'false', 'ok')],
    result: 'string',
    resultTone: 'ok',
    out: [L3, L4, L5, L8, L11, L13, L14, L18],
  },
]
