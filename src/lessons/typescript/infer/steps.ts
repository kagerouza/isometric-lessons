import type { BaseStep } from '../../../components/LessonPlayer'

// Verified with scripts/check-ts.mjs (TypeScript 5.8, strict). Each panel line is the type tsc
// computes for the alias application on that line (a ^? query on the type reference).
export const code = `type Ret<F> =
  F extends (...args: any[]) => infer R ? R : never;

type A = Ret<() => number>;
type B = Ret<(s: string) => boolean[]>;

type Unwrap<T> =
  T extends Promise<infer V> ? Unwrap<V> : T;

type C = Unwrap<Promise<Promise<string>>>;
type D = Unwrap<number>;

type Head<T> =
  T extends [infer H, ...unknown[]] ? H : never;
type Tail<T> =
  T extends [unknown, ...infer R] ? R : never;

type E = Head<[1, 2, 3]>;
type F = Tail<[1, 2, 3]>;
type G = Head<[]>;
type H = Ret<string>;`

/** idle: not in play · type: part of the pattern or input · focus: being matched / still working · ok: matched, captured · error: no match */
export type Tone = 'idle' | 'type' | 'focus' | 'ok' | 'error'

export interface Cell {
  label: string
  tone: Tone
  /** An infer slot in the pattern: a hole that the matching piece of the input fills. */
  slot?: boolean
}

type Row = [Cell | null, Cell | null, Cell | null]

export interface Step extends BaseStep {
  /** The shape after extends, split into pieces (back row). */
  pattern: Row
  /** The type being tested, split the same way (front row). */
  input: Row
  /** Column whose input piece is captured by the infer slot, or null. */
  capture: number | null
  /** What the conditional evaluates to so far ('' = nothing yet). */
  result: string
  resultTone: Tone
}

const L4 = 'line 4 · Ret<() => number>: number'
const L5 = 'line 5 · Ret<(s: string) => boolean[]>: boolean[]'
const L10 = 'line 10 · Unwrap<Promise<Promise<string>>>: string'
const L11 = 'line 11 · Unwrap<number>: number'
const L18 = 'line 18 · Head<[1, 2, 3]>: 1'
const L19 = 'line 19 · Tail<[1, 2, 3]>: [2, 3]'
const L20 = 'line 20 · Head<[]>: never'
const L21 = 'line 21 · Ret<string>: never'

const c = (label: string, tone: Tone, slot = false): Cell => ({ label, tone, slot })
const RET = (t: Tone = 'type', slot: Tone = 'type'): Row => [c('(...args)', t), c('=>', t), c('infer R', slot, true)]
const UNWRAP = (t: Tone = 'type', slot: Tone = 'type'): Row => [c('Promise<', t), c('infer V', slot, true), c('>', t)]
const HEAD = (slot: Tone = 'type', rest: Tone = 'type'): Row => [c('infer H', slot, true), c('...unknown[]', rest), null]
const EMPTY: Row = [null, null, null]

export const steps: Step[] = [
  {
    title: 'A pattern with a hole',
    caption:
      'Ret asks: does F look like a function? The pattern has a hole where the return type goes. infer R names that hole, and the true branch can use R.',
    line: 2,
    pattern: RET(),
    input: EMPTY,
    capture: null,
    result: '',
    resultTone: 'idle',
    out: [],
  },
  {
    title: 'Match () => number',
    caption:
      'TypeScript lines the input up against the pattern. () fits (...args), the arrows line up, and whatever sits in the hole is number. R = number, so A is number.',
    line: 4,
    pattern: RET('ok', 'ok'),
    input: [c('()', 'ok'), c('=>', 'ok'), c('number', 'ok')],
    capture: 2,
    result: 'number',
    resultTone: 'ok',
    out: [L4],
  },
  {
    title: 'Any parameters, any result',
    caption: '(...args: any[]) accepts any parameter list, so only the return type matters. The hole now holds boolean[].',
    line: 5,
    pattern: RET('ok', 'ok'),
    input: [c('(s: string)', 'ok'), c('=>', 'ok'), c('boolean[]', 'ok')],
    capture: 2,
    result: 'boolean[]',
    resultTone: 'ok',
    out: [L4, L5],
  },
  {
    title: 'A pattern that recurses',
    caption:
      'Unwrap matches Promise<something> and captures the inside as V. On a match it calls itself on V; on a miss it returns T unchanged.',
    line: 8,
    pattern: UNWRAP(),
    input: EMPTY,
    capture: null,
    result: '',
    resultTone: 'idle',
    out: [L4, L5],
  },
  {
    title: 'Peel the outer Promise',
    caption: 'The input matches. V captures what is inside the outer Promise: Promise<string>. The true branch says: run Unwrap again on that.',
    line: 10,
    pattern: UNWRAP('ok', 'ok'),
    input: [c('Promise<', 'ok'), c('Promise<string>', 'ok'), c('>', 'ok')],
    capture: 1,
    result: 'Unwrap<Promise<string>>',
    resultTone: 'focus',
    out: [L4, L5],
  },
  {
    title: 'Peel the next one',
    caption: 'Same pattern, smaller input. Promise<string> matches too, V is string, and Unwrap runs once more.',
    line: 10,
    pattern: UNWRAP('ok', 'ok'),
    input: [c('Promise<', 'ok'), c('string', 'ok'), c('>', 'ok')],
    capture: 1,
    result: 'Unwrap<string>',
    resultTone: 'focus',
    out: [L4, L5],
  },
  {
    title: 'No match: the false branch',
    caption: 'string is not a Promise. The pattern fails, nothing is captured, and the false branch returns T itself. C is string.',
    line: 10,
    pattern: UNWRAP('error', 'idle'),
    input: [null, c('string', 'error'), null],
    capture: null,
    result: 'string',
    resultTone: 'ok',
    out: [L4, L5, L10],
  },
  {
    title: 'Not a Promise at all',
    caption: 'number misses on the first try, so it comes back untouched. Unwrap is a small version of the built-in Awaited.',
    line: 11,
    pattern: UNWRAP('error', 'idle'),
    input: [null, c('number', 'error'), null],
    capture: null,
    result: 'number',
    resultTone: 'ok',
    out: [L4, L5, L10, L11],
  },
  {
    title: 'Patterns for tuples',
    caption: 'Head matches a tuple with at least one element and captures the first. ...unknown[] soaks up the rest, however long.',
    line: 14,
    pattern: HEAD(),
    input: EMPTY,
    capture: null,
    result: '',
    resultTone: 'idle',
    out: [L4, L5, L10, L11],
  },
  {
    title: 'Head of [1, 2, 3]',
    caption: 'The first element lands in the hole: H = 1, the literal type. 2 and 3 go into the rest and are ignored.',
    line: 18,
    pattern: HEAD('ok', 'ok'),
    input: [c('1', 'ok'), c('...[2, 3]', 'ok'), null],
    capture: 0,
    result: '1',
    resultTone: 'ok',
    out: [L4, L5, L10, L11, L18],
  },
  {
    title: 'Tail: infer the rest',
    caption: 'Tail moves the hole to the rest position. unknown takes the first element, and ...infer R captures everything after it as a tuple: [2, 3].',
    line: 19,
    pattern: [c('unknown', 'ok'), c('...infer R', 'ok', true), null],
    input: [c('1', 'ok'), c('...[2, 3]', 'ok'), null],
    capture: 1,
    result: '[2, 3]',
    resultTone: 'ok',
    out: [L4, L5, L10, L11, L18, L19],
  },
  {
    title: 'An empty tuple misses',
    caption: '[] has no first element, so [infer H, ...unknown[]] cannot match. H is never assigned and Head falls to its false branch: never.',
    line: 20,
    pattern: HEAD('error', 'idle'),
    input: [c('[]', 'error'), null, null],
    capture: null,
    result: 'never',
    resultTone: 'error',
    out: [L4, L5, L10, L11, L18, L19, L20],
  },
  {
    title: 'Not a function',
    caption: 'string has no call signature, so the function pattern fails and Ret gives never. infer only captures when the whole pattern matches.',
    line: 21,
    pattern: RET('error', 'idle'),
    input: [c('string', 'error'), null, null],
    capture: null,
    result: 'never',
    resultTone: 'error',
    out: [L4, L5, L10, L11, L18, L19, L20, L21],
  },
]
