import type { BaseStep } from '../../../components/LessonPlayer'

// Verified with scripts/check-ts.mjs (TypeScript 6.0, strict). The panel shows what tsc reports:
// types from ^? queries and the compiler errors.
export const code = `type HasLength = { length: number };

function longest<T extends HasLength>(a: T, b: T) {
  return a.length >= b.length ? a : b;
}
const w = longest('ab', 'abc');
const l = longest([1, 2], [3]);
longest(10, 20);

type User = { id: number; name: string };
let key: keyof User = 'name';

function getProp<T, K extends keyof T>(
  o: T,
  k: K,
): T[K] {
  return o[k];
}
const u: User = { id: 1, name: 'Ada' };
const id = getProp(u, 'id');
const nm = getProp(u, 'name');
getProp(u, 'age');`

/**
 * idle: not decided yet · focus: what this line is about · type: a known type
 * ok: passes the constraint / matched · error: rejected by tsc
 */
export type PartState = 'idle' | 'focus' | 'type' | 'ok' | 'error'

export interface Part {
  label: string
  state: PartState
}

export interface Step extends BaseStep {
  /** The constraint plate behind the slot: what the slot accepts. */
  gate: Part | null
  /** The type parameter being filled. */
  slot: Part | null
  /** The type that comes out. */
  result: Part | null
  /** Arguments checked against the gate, or the row of key plates keyof produces. */
  row: (Part & { id: string })[]
}

const L6 = 'line 6 · w: "ab" | "abc"'
const L7 = 'line 7 · l: number[]'
const E8 = "line 8 · error TS2345: Argument of type 'number' is not assignable to parameter of type 'HasLength'."
const L11 = 'line 11 · key: keyof User'
const L20 = 'line 20 · id: number'
const L21 = 'line 21 · nm: string'
const E22 = 'line 22 · error TS2345: Argument of type \'"age"\' is not assignable to parameter of type \'keyof User\'.'

const GATE_LEN = { label: 'extends HasLength', state: 'type' } as const
const KEYS = [
  { id: 'id', label: "'id'", state: 'type' },
  { id: 'name', label: "'name'", state: 'type' },
] as const
const GATE_KEYS = { label: 'extends keyof T', state: 'type' } as const

export const steps: Step[] = [
  {
    title: 'A shape to require',
    caption: 'HasLength describes anything with a numeric length property: strings, arrays, and plain objects that have one.',
    line: 1,
    gate: { label: '{ length: number }', state: 'focus' },
    slot: null,
    result: null,
    row: [],
    out: [],
  },
  {
    title: 'The slot gets a gate',
    caption: 'T extends HasLength is a constraint. T is still filled per call, but only with types that are assignable to HasLength.',
    line: 3,
    gate: { label: 'extends HasLength', state: 'focus' },
    slot: { label: 'T', state: 'idle' },
    result: { label: 'returns T', state: 'idle' },
    row: [],
    out: [],
  },
  {
    title: 'The body may use length',
    caption: 'Without the constraint, a.length would be an error: an arbitrary T might not have it. With it, every T is known to have a number length.',
    line: 4,
    gate: { label: 'extends HasLength', state: 'ok' },
    slot: { label: 'T', state: 'focus' },
    result: { label: 'returns T', state: 'idle' },
    row: [],
    out: [],
  },
  {
    title: 'Strings pass the gate',
    caption: "Both strings have a length, so they pass. T is the return type itself, so TypeScript keeps the literals: w is \"ab\" | \"abc\".",
    line: 6,
    gate: GATE_LEN,
    slot: { label: 'T = "ab"|"abc"', state: 'ok' },
    result: { label: 'w: "ab" | "abc"', state: 'type' },
    row: [
      { id: 'a', label: "'ab'", state: 'ok' },
      { id: 'b', label: "'abc'", state: 'ok' },
    ],
    out: [L6],
  },
  {
    title: 'Arrays pass too',
    caption: 'number[] has a length as well. The constraint only checks the shape; T itself becomes number[], not HasLength.',
    line: 7,
    gate: GATE_LEN,
    slot: { label: 'T = number[]', state: 'ok' },
    result: { label: 'l: number[]', state: 'type' },
    row: [
      { id: 'a', label: '[1, 2]', state: 'ok' },
      { id: 'b', label: '[3]', state: 'ok' },
    ],
    out: [L6, L7],
  },
  {
    title: 'A number is turned away',
    caption: 'number has no length property, so it is not assignable to HasLength. The call is rejected at the argument.',
    line: 8,
    gate: { label: 'extends HasLength', state: 'focus' },
    slot: { label: 'T', state: 'idle' },
    result: { label: 'TS2345', state: 'error' },
    row: [
      { id: 'a', label: '10', state: 'error' },
      { id: 'b', label: '20', state: 'error' },
    ],
    out: [L6, L7, E8],
  },
  {
    title: 'keyof lists the keys',
    caption: 'keyof User is a type made of User\'s property names: the union "id" | "name". Each key is a literal type of its own.',
    line: 10,
    gate: { label: 'keyof User', state: 'focus' },
    slot: null,
    result: null,
    row: [...KEYS],
    out: [L6, L7, E8],
  },
  {
    title: 'A variable of key type',
    caption: "key accepts 'id' or 'name' and nothing else. tsc prints the type as keyof User; it is the same set as \"id\" | \"name\".",
    line: 11,
    gate: { label: 'keyof User', state: 'type' },
    slot: null,
    result: { label: 'key: keyof User', state: 'type' },
    row: [KEYS[0], { ...KEYS[1], state: 'ok' }],
    out: [L6, L7, E8, L11],
  },
  {
    title: 'One slot constrains the other',
    caption: 'getProp has two slots. K extends keyof T: whatever fills T decides which keys K may be. The return type T[K] is an indexed access.',
    line: 13,
    gate: GATE_KEYS,
    slot: { label: 'K', state: 'idle' },
    result: { label: 'returns T[K]', state: 'idle' },
    row: [],
    out: [L6, L7, E8, L11],
  },
  {
    title: "K = 'id', so T[K] is number",
    caption: 'u fills T with User, so K must be a key of User. \'id\' fills K, and T[K] becomes User["id"]: number, the exact property type.',
    line: 20,
    gate: { label: 'keyof User', state: 'ok' },
    slot: { label: 'K = "id"', state: 'ok' },
    result: { label: 'id: number', state: 'type' },
    row: [{ ...KEYS[0], state: 'focus' }, KEYS[1]],
    out: [L6, L7, E8, L11, L20],
  },
  {
    title: "K = 'name', so string",
    caption: "Same function, another key. User[\"name\"] is string, so nm is string. No union, no any: each call reads one property's exact type.",
    line: 21,
    gate: { label: 'keyof User', state: 'ok' },
    slot: { label: 'K = "name"', state: 'ok' },
    result: { label: 'nm: string', state: 'type' },
    row: [KEYS[0], { ...KEYS[1], state: 'focus' }],
    out: [L6, L7, E8, L11, L20, L21],
  },
  {
    title: 'Not a key: error',
    caption: "'age' is not in keyof User, so it can't fill K. The typo is caught at the call, before o[k] ever runs.",
    line: 22,
    gate: { label: 'keyof User', state: 'focus' },
    slot: { label: 'K', state: 'idle' },
    result: { label: 'TS2345', state: 'error' },
    row: [...KEYS, { id: 'age', label: "'age'", state: 'error' }],
    out: [L6, L7, E8, L11, L20, L21, E22],
  },
]
