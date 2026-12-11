import type { BaseStep } from '../../../components/LessonPlayer'

// Verified with scripts/check-ts.mjs (TypeScript 5.8, strict). The panel shows what tsc reports:
// types from ^? queries and the compiler errors.
export const code = `function first<T>(items: T[]): T {
  return items[0];
}

const n = first<number>([10, 20]);
const s = first<string>(['a', 'b']);
const b = first([true, false]);

n.toUpperCase();

function firstAny(items: any[]): any {
  return items[0];
}

const lost = firstAny([10, 20]);
lost.toUpperCase();

first<number>(['a']);`

/**
 * idle: empty or untyped · focus: what this line is about · type: a known type
 * ok: filled / accepted · error: what tsc rejects
 */
export type PartState = 'idle' | 'focus' | 'type' | 'ok' | 'error'

export type ResultId = 'n' | 's' | 'b' | 'lost'

export interface Part {
  label: string
  state: PartState
}

export interface Step extends BaseStep {
  /** The signature laid out on the floor: parameter → slot → return type. */
  param: Part
  slot: Part
  ret: Part
  /** The type is travelling from argument to return on this step. */
  flow: boolean
  /** Variables declared so far, on the plates in front. */
  results: { id: ResultId; label: string; state: PartState }[]
  /** The plate the return type is landing on now. */
  target?: ResultId
}

const L2 = 'line 2 · items[0]: T'
const L5 = 'line 5 · n: number'
const L6 = 'line 6 · s: string'
const L7 = 'line 7 · b: boolean'
const E9 = "line 9 · error TS2339: Property 'toUpperCase' does not exist on type 'number'."
const L15 = 'line 15 · lost: any'
const E18 = "line 18 · error TS2322: Type 'string' is not assignable to type 'number'."

const SIG = {
  param: { label: 'items: T[]', state: 'type' },
  slot: { label: 'T', state: 'idle' },
  ret: { label: 'returns T', state: 'type' },
} as const

const N = { id: 'n', label: 'n: number', state: 'type' } as const
const S = { id: 's', label: 's: string', state: 'type' } as const
const B = { id: 'b', label: 'b: boolean', state: 'type' } as const
const ANY = { param: { label: 'items: any[]', state: 'idle' }, slot: { label: 'any', state: 'idle' }, ret: { label: 'returns any', state: 'idle' } } as const
const LOST = { id: 'lost', label: 'lost: any', state: 'idle' } as const

export const steps: Step[] = [
  {
    title: 'T is an empty slot',
    caption: '<T> declares a type parameter: a slot with no type in it yet. The parameter and the return type both point at the same slot.',
    line: 1,
    ...SIG,
    flow: false,
    results: [],
    out: [],
  },
  {
    title: 'The body only knows T',
    caption: 'items[0] has type T. The body is checked once, for every T at once, so it may only do what works whatever T turns out to be.',
    line: 2,
    ...SIG,
    slot: { label: 'T', state: 'focus' },
    flow: false,
    results: [],
    out: [L2],
  },
  {
    title: 'first<number> fills the slot',
    caption: 'This call writes number into the slot. For this call only, items is number[] and the return type is number.',
    line: 5,
    param: { label: 'number[]', state: 'type' },
    slot: { label: 'T = number', state: 'focus' },
    ret: { label: 'number', state: 'type' },
    flow: true,
    results: [],
    out: [L2],
  },
  {
    title: 'number comes out',
    caption: 'The type flows from the slot to the return, so n is number. Nothing was lost on the way.',
    line: 5,
    param: { label: 'number[]', state: 'type' },
    slot: { label: 'T = number', state: 'ok' },
    ret: { label: 'number', state: 'focus' },
    flow: true,
    results: [N],
    target: 'n',
    out: [L2, L5],
  },
  {
    title: 'Same function, new filling',
    caption: 'Each call gets a fresh slot. first<string> fills it with string, so s is string. One function, a different exact type per call.',
    line: 6,
    param: { label: 'string[]', state: 'type' },
    slot: { label: 'T = string', state: 'ok' },
    ret: { label: 'string', state: 'focus' },
    flow: true,
    results: [N, S],
    target: 's',
    out: [L2, L5, L6],
  },
  {
    title: 'Inferred from the argument',
    caption: 'No <…> this time. TypeScript reads boolean[] off the argument, matches it against T[] and fills the slot itself: b is boolean.',
    line: 7,
    param: { label: 'boolean[]', state: 'focus' },
    slot: { label: 'T = boolean', state: 'ok' },
    ret: { label: 'boolean', state: 'type' },
    flow: true,
    results: [N, S, B],
    target: 'b',
    out: [L2, L5, L6, L7],
  },
  {
    title: 'The exact type pays off',
    caption: 'n kept its type, so tsc knows n is a number and has no toUpperCase. The mistake is caught before the code runs.',
    line: 9,
    ...SIG,
    flow: false,
    results: [{ ...N, state: 'error' }, S, B],
    out: [L2, L5, L6, L7, E9],
  },
  {
    title: 'any instead of a slot',
    caption: 'firstAny takes any[] and returns any. There is no slot, so nothing links what goes in to what comes out.',
    line: 11,
    ...ANY,
    flow: false,
    results: [N, S, B],
    out: [L2, L5, L6, L7, E9],
  },
  {
    title: 'number in, any out',
    caption: 'We passed number[], but the return type is fixed: any. lost is any, and the number is forgotten.',
    line: 15,
    ...ANY,
    flow: false,
    results: [N, S, B, LOST],
    target: 'lost',
    out: [L2, L5, L6, L7, E9, L15],
  },
  {
    title: 'No error, still wrong',
    caption: 'lost.toUpperCase() is the same mistake as line 9, but any switches the checks off. tsc says nothing; the call throws at runtime.',
    line: 16,
    ...ANY,
    flow: false,
    results: [N, S, B, { ...LOST, state: 'focus' }],
    out: [L2, L5, L6, L7, E9, L15],
  },
  {
    title: 'A filled slot is a promise',
    caption: 'first<number> fixes T before the argument is looked at. Then items must be number[], and the string \'a\' does not fit.',
    line: 18,
    param: { label: 'number[]', state: 'error' },
    slot: { label: 'T = number', state: 'focus' },
    ret: { label: 'number', state: 'idle' },
    flow: false,
    results: [N, S, B, LOST],
    out: [L2, L5, L6, L7, E9, L15, E18],
  },
]
