import type { BaseStep } from '../../../components/LessonPlayer'

// Verified with scripts/check-ts.mjs (TypeScript 6.0, strict). The panel shows what tsc reports:
// types from ^? queries and the compiler errors.
export const code = `function pair<T>(a: T, b: T): T[] {
  return [a, b];
}
const p = pair(1, 2);
const q = pair(1, 'x');
const mixed = [1, 'x'];

const lens = ['a', 'bb'].map((s) => s.length);

let wide = 'GET';
const exact = 'GET';

function keep<T>(x: T): T { return x; }
function pin<const T>(x: T): T { return x; }
const loose = keep(['a', 1]);
const tight = pin(['a', 1]);`

/**
 * idle: nothing decided yet · focus: what this line is about · type: a known type
 * ok: chosen / fits · error: rejected by tsc
 */
export type PartState = 'idle' | 'focus' | 'type' | 'ok' | 'error'

export interface Part {
  label: string
  state: PartState
}

export interface Step extends BaseStep {
  /** Where inference reads from: argument types, elements, the surrounding context. */
  cands: (Part & { id: string })[]
  /** What is being decided: a type parameter, an element type, a callback parameter. */
  slot: Part
  /** The type that comes out. */
  result: Part
}

const L4 = 'line 4 · p: number[]'
const E5 = "line 5 · error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'."
const L6 = 'line 6 · mixed: (string | number)[]'
const L8s = 'line 8 · s: string'
const L8 = 'line 8 · lens: number[]'
const L10 = 'line 10 · wide: string'
const L11 = 'line 11 · exact: "GET"'
const L15 = 'line 15 · loose: (string | number)[]'
const L16 = 'line 16 · tight: readonly ["a", 1]'

export const steps: Step[] = [
  {
    title: 'One slot, two inputs',
    caption: 'pair has one type parameter and two parameters that both use it. Whatever a and b are, they must agree on a single T.',
    line: 1,
    cands: [],
    slot: { label: 'T', state: 'idle' },
    result: { label: 'returns T[]', state: 'idle' },
    out: [],
  },
  {
    title: 'Each argument is a candidate',
    caption: 'No <…> at the call, so TypeScript infers T. It walks the arguments and collects one candidate per place T appears: 1 and 2.',
    line: 4,
    cands: [
      { id: 'a', label: '1', state: 'focus' },
      { id: 'b', label: '2', state: 'focus' },
    ],
    slot: { label: 'T = ?', state: 'focus' },
    result: { label: 'returns T[]', state: 'idle' },
    out: [],
  },
  {
    title: 'Candidates agree: number',
    caption: 'Both literals widen to number, and number covers both. T = number, so p is number[].',
    line: 4,
    cands: [
      { id: 'a', label: '1', state: 'ok' },
      { id: 'b', label: '2', state: 'ok' },
    ],
    slot: { label: 'T = number', state: 'ok' },
    result: { label: 'p: number[]', state: 'type' },
    out: [L4],
  },
  {
    title: 'Candidates disagree: error',
    caption: "1 and 'x' share no type. TypeScript does not invent a union for T: it takes the first candidate, number, then checks 'x' against it.",
    line: 5,
    cands: [
      { id: 'a', label: '1', state: 'ok' },
      { id: 'b', label: "'x'", state: 'error' },
    ],
    slot: { label: 'T = number', state: 'focus' },
    result: { label: 'TS2345', state: 'error' },
    out: [L4, E5],
  },
  {
    title: 'An array literal makes a union',
    caption: 'No type parameter here. An array literal takes the best common type of its elements, and when none covers the rest, their union.',
    line: 6,
    cands: [
      { id: 'a', label: '1', state: 'type' },
      { id: 'b', label: "'x'", state: 'type' },
    ],
    slot: { label: 'string | number', state: 'ok' },
    result: { label: '(string | number)[]', state: 'type' },
    out: [L4, E5, L6],
  },
  {
    title: 's is typed by its context',
    caption: "s has no annotation, yet it's a string. map's signature says the callback receives each element, so the type flows into s from outside.",
    line: 8,
    cands: [{ id: 'ctx', label: 'string[]', state: 'type' }],
    slot: { label: 's: string', state: 'focus' },
    result: { label: 'map → U[]', state: 'idle' },
    out: [L4, E5, L6, L8s],
  },
  {
    title: 'The callback fills map’s slot',
    caption: "Now inference runs forward: s.length is number, so map's own type parameter U is number and lens is number[].",
    line: 8,
    cands: [{ id: 'ctx', label: 'string[]', state: 'type' }],
    slot: { label: 's: string', state: 'ok' },
    result: { label: 'lens: number[]', state: 'type' },
    out: [L4, E5, L6, L8s, L8],
  },
  {
    title: 'let widens the literal',
    caption: "A let can be reassigned later, so TypeScript widens 'GET' to string. Any string may go there afterwards.",
    line: 10,
    cands: [{ id: 'lit', label: "'GET'", state: 'focus' }],
    slot: { label: 'let → widen', state: 'focus' },
    result: { label: 'wide: string', state: 'type' },
    out: [L4, E5, L6, L8s, L8, L10],
  },
  {
    title: 'const keeps it',
    caption: 'A const can never change, so the literal type is exact: exact is "GET", a type with one value in it.',
    line: 11,
    cands: [{ id: 'lit', label: "'GET'", state: 'ok' }],
    slot: { label: 'const → keep', state: 'ok' },
    result: { label: 'exact: "GET"', state: 'type' },
    out: [L4, E5, L6, L8s, L8, L10, L11],
  },
  {
    title: 'A plain T widens',
    caption: "keep(['a', 1]) infers T from the array literal, which is (string | number)[]. The order and the exact values are gone.",
    line: 15,
    cands: [{ id: 'arr', label: "['a', 1]", state: 'focus' }],
    slot: { label: 'T', state: 'ok' },
    result: { label: '(string | number)[]', state: 'type' },
    out: [L4, E5, L6, L8s, L8, L10, L11, L15],
  },
  {
    title: 'const T asks for literals',
    caption: 'The const modifier on a type parameter tells TypeScript to infer as if the caller had written as const.',
    line: 14,
    cands: [],
    slot: { label: 'const T', state: 'focus' },
    result: { label: 'returns T', state: 'idle' },
    out: [L4, E5, L6, L8s, L8, L10, L11, L15],
  },
  {
    title: 'A readonly tuple comes out',
    caption: 'Same argument, but now T is readonly ["a", 1]: exactly two items, "a" first, 1 second. No as const at the call site.',
    line: 16,
    cands: [{ id: 'arr', label: "['a', 1]", state: 'ok' }],
    slot: { label: 'const T', state: 'ok' },
    result: { label: 'readonly ["a", 1]', state: 'type' },
    out: [L4, E5, L6, L8s, L8, L10, L11, L15, L16],
  },
]
