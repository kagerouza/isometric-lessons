import type { BaseStep } from '../../../components/LessonPlayer'

// Verified with scripts/check-ts.mjs (TypeScript 5.8, strict). Each panel line is the type tsc
// computes for the alias application on that line (a ^? query on the type reference).
export const code = `interface User {
  readonly id: number;
  name: string;
  email?: string;
}

type Same<T> = { [K in keyof T]: T[K] };
type A = Same<User>;
type Mutable<T> = { -readonly [K in keyof T]: T[K] };
type B = Mutable<User>;
type Full<T> = { [K in keyof T]-?: T[K] };
type C = Full<User>;
type Frozen<T> = { +readonly [K in keyof T]+?: T[K] };
type D = Frozen<User>;

type Getters<T> = {
  [K in keyof T as \`get\${Capitalize<K & string>}\`]:
    () => T[K];
};
type E = Getters<User>;

type Strings<T> = {
  [K in keyof T as T[K] extends string ? K : never]:
    T[K];
};
type F = Strings<User>;`

export type Key = 'id' | 'name' | 'email'

/** idle: waiting · type: a key of the input · focus: the key K is bound to now · ok: in the result · drop: remapped to never */
export type Tone = 'idle' | 'type' | 'focus' | 'ok' | 'drop'

export interface OutKey {
  label: string
  tone: Tone
}

export interface Step extends BaseStep {
  /** State of each key of User (back row). */
  src: Record<Key, Tone>
  /** The part of the mapped type doing the work, printed on the middle plate. */
  rule: string
  ruleActive: boolean
  /** Keys produced so far (front row); a missing key is not produced (yet). */
  result: Partial<Record<Key, OutKey>>
}

const L8 = 'line 8 · Same<User>: { readonly id: number; name: string; email?: string | undefined; }'
const L10 = 'line 10 · Mutable<User>: { id: number; name: string; email?: string | undefined; }'
const L12 = 'line 12 · Full<User>: { readonly id: number; name: string; email: string; }'
const L14 =
  'line 14 · Frozen<User>: { readonly id?: number | undefined; readonly name?: string | undefined; readonly email?: string | undefined; }'
const L20 =
  'line 20 · Getters<User>: { readonly getId: () => number; getName: () => string; getEmail?: (() => string | undefined) | undefined; }'
const L26 = 'line 26 · Strings<User>: { name: string; }'

const ALL: Record<Key, Tone> = { id: 'type', name: 'type', email: 'type' }
const k = (label: string, tone: Tone = 'ok'): OutKey => ({ label, tone })
const FILTER = 'as T[K] extends string'

export const steps: Step[] = [
  {
    title: 'User has three keys',
    caption:
      'keyof User is the union of its keys: "id" | "name" | "email". Each key carries its modifiers: id is readonly, email is optional.',
    line: 1,
    src: ALL,
    rule: 'keyof User',
    ruleActive: false,
    result: {},
    out: [],
  },
  {
    title: 'K takes each key in turn',
    caption:
      '[K in keyof T] is a loop. K is bound to "id" first, and the right side, T[K], gives that key\'s value type: number.',
    line: 7,
    src: { ...ALL, id: 'focus' },
    rule: "K = 'id'",
    ruleActive: true,
    result: { id: k('readonly id', 'focus') },
    out: [],
  },
  {
    title: 'Modifiers come along',
    caption:
      'A mapped type over keyof T is homomorphic: it copies each key\'s readonly and ? unless you say otherwise. Same<User> is User again.',
    line: 8,
    src: ALL,
    rule: '[K in keyof T]',
    ruleActive: false,
    result: { id: k('readonly id'), name: k('name'), email: k('email?') },
    out: [L8],
  },
  {
    title: '-readonly strips readonly',
    caption: 'A minus in front of readonly removes it from every key it touches. id becomes writable; the others had nothing to remove.',
    line: 10,
    src: ALL,
    rule: '-readonly',
    ruleActive: true,
    result: { id: k('id', 'focus'), name: k('name'), email: k('email?') },
    out: [L8, L10],
  },
  {
    title: '-? makes keys required',
    caption: '-? removes optionality. email becomes required, and the | undefined that ? added goes with it: email: string.',
    line: 12,
    src: ALL,
    rule: '-?',
    ruleActive: true,
    result: { id: k('readonly id'), name: k('name'), email: k('email', 'focus') },
    out: [L8, L10, L12],
  },
  {
    title: '+ adds them',
    caption: '+readonly and +? add the modifier to every key. A bare readonly or ? means the same as with +. This is Readonly<Partial<User>> in one step.',
    line: 14,
    src: ALL,
    rule: '+readonly +?',
    ruleActive: true,
    result: { id: k('readonly id?', 'focus'), name: k('readonly name?', 'focus'), email: k('readonly email?', 'focus') },
    out: [L8, L10, L12, L14],
  },
  {
    title: 'as renames the key',
    caption: 'The as clause computes a new key from K. For K = "id", the template literal gives "getId". The value becomes a getter, () => T[K].',
    line: 17,
    src: { ...ALL, id: 'focus' },
    rule: 'as `get${Capitalize<K>}`',
    ruleActive: true,
    result: { id: k('readonly getId', 'focus') },
    out: [L8, L10, L12, L14],
  },
  {
    title: 'Renamed keys keep modifiers',
    caption: 'getName and getEmail follow. Each new key inherits the modifiers of the key it came from: getId stays readonly, getEmail stays optional.',
    line: 20,
    src: ALL,
    rule: 'as `get${Capitalize<K>}`',
    ruleActive: false,
    result: { id: k('readonly getId'), name: k('getName'), email: k('getEmail?') },
    out: [L8, L10, L12, L14, L20],
  },
  {
    title: 'Remap to never to drop a key',
    caption: 'This as clause asks a question per key. For id, T[K] is number, not a string, so the new key is never. A never key is simply left out.',
    line: 23,
    src: { ...ALL, id: 'focus' },
    rule: FILTER,
    ruleActive: true,
    result: { id: k('never', 'drop') },
    out: [L8, L10, L12, L14, L20],
  },
  {
    title: 'name passes',
    caption: 'For name, T[K] is string. The check passes and the key stays K: name is kept with its value type.',
    line: 23,
    src: { id: 'idle', name: 'focus', email: 'type' },
    rule: FILTER,
    ruleActive: true,
    result: { id: k('never', 'drop'), name: k('name') },
    out: [L8, L10, L12, L14, L20],
  },
  {
    title: 'email fails',
    caption:
      'email is optional, so T[K] reads as string | undefined. That is not assignable to string, so email is remapped to never and dropped too.',
    line: 23,
    src: { id: 'idle', name: 'idle', email: 'focus' },
    rule: FILTER,
    ruleActive: true,
    result: { id: k('never', 'drop'), name: k('name'), email: k('never', 'drop') },
    out: [L8, L10, L12, L14, L20],
  },
  {
    title: 'Only name is left',
    caption: 'never keys vanish from the result. Strings<User> is { name: string }: a key filter written as a mapped type.',
    line: 26,
    src: ALL,
    rule: FILTER,
    ruleActive: false,
    result: { name: k('name') },
    out: [L8, L10, L12, L14, L20, L26],
  },
]
