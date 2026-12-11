import type { BaseStep } from '../../../components/LessonPlayer'

// Verified with scripts/check-ts.mjs --run (TypeScript 5.8, strict). The panel shows what tsc reports
// (types from ^? queries, errors) and, prefixed run ·, what the JavaScript printed when it ran.
export const code = `interface Fish { swim(): void }
interface Bird { fly(): void }
type Pet = Fish | Bird;

function isFish(a: Pet): a is Fish {
  return 'swim' in a;
}

function move(a: Pet) {
  if (isFish(a)) a.swim();
  else a.fly();
}

const pets: Pet[] = [{ swim() {} }, { fly() {} }];
const fish = pets.filter(isFish);

function assertStr(v: unknown): asserts v is string {
  if (typeof v !== 'string') throw new Error('!str');
}
const input: unknown = 'hi';
assertStr(input);
console.log(input.toUpperCase());

function isText(v: unknown): v is string {
  return true; // a lie the checker believes
}
const n: unknown = 42;
if (isText(n)) console.log(n.toUpperCase());`

/** Members on the floor: Fish/Bird for the Pet part, string/number/other for the unknown part. */
export type Member = 'fish' | 'bird' | 'str' | 'num' | 'other'

/**
 * in: part of the type here · focus: what the predicate claims · ok: confirmed, safe to use
 * out: excluded on this path · error: where the runtime value really is when the claim was false
 */
export type MemberState = 'in' | 'focus' | 'ok' | 'out' | 'error'

export interface Step extends BaseStep {
  /** Only the members of the current part are present. */
  members: Partial<Record<Member, MemberState>>
  /** The variable's type at this line, on the plate behind. */
  plate: string
  /** The predicate in play, on the plate in front (null: none). */
  guard: string | null
  /** The actual runtime value, sitting on the member it belongs to. */
  value?: { on: Member; label: string; state: 'idle' | 'ok' | 'error' }
}

const L10 = 'line 10 · a: Fish'
const L11 = 'line 11 · a: Bird'
const L15 = 'line 15 · fish: Fish[]'
const L21 = 'line 21 · input: unknown'
const L22 = 'line 22 · input: string'
const L28 = 'line 28 · n: string'
const R1 = 'run · HI'
const R2 = 'run · TypeError: n.toUpperCase is not a function'

const TSC = [L10, L11, L15, L21, L22, L28]

export const steps: Step[] = [
  {
    title: 'Two kinds of pet',
    caption: 'Pet is a Fish or a Bird. They share no property, so there is no kind field to switch on.',
    line: 3,
    members: { fish: 'in', bird: 'in' },
    plate: 'Pet = Fish | Bird',
    guard: null,
    out: [],
  },
  {
    title: 'A predicate return type',
    caption:
      'a is Fish in place of boolean says: when this returns true, the argument is a Fish. It still returns a boolean at runtime.',
    line: 5,
    members: { fish: 'focus', bird: 'in' },
    plate: 'isFish(a: Pet)',
    guard: 'a is Fish',
    out: [],
  },
  {
    title: 'tsc trusts the body',
    caption:
      "The body only has to return a boolean. tsc does not check that 'swim' in a really proves Fish. Here it does, but that is your promise, not tsc's.",
    line: 6,
    members: { fish: 'focus', bird: 'in' },
    plate: 'isFish(a: Pet)',
    guard: 'a is Fish',
    out: [],
  },
  {
    title: 'True branch: a is Fish',
    caption: 'Calling the predicate in a condition narrows like typeof would. Inside the if, a is Fish and swim() is allowed.',
    line: 10,
    members: { fish: 'focus', bird: 'out' },
    plate: 'a: Fish',
    guard: 'a is Fish',
    out: [L10],
  },
  {
    title: 'Else branch: a is Bird',
    caption: 'The false branch removes Fish from the union, leaving Bird. A predicate narrows both ways.',
    line: 11,
    members: { fish: 'out', bird: 'focus' },
    plate: 'a: Bird',
    guard: 'a is Fish',
    out: [L10, L11],
  },
  {
    title: 'filter keeps the claim',
    caption:
      'Array filter has an overload for predicates: pass one and the result is typed by what it proves. fish is Fish[], not Pet[].',
    line: 15,
    members: { fish: 'ok', bird: 'out' },
    plate: 'fish: Fish[]',
    guard: 'a is Fish',
    out: [L10, L11, L15],
  },
  {
    title: 'An assertion function',
    caption:
      'asserts v is string means: if this call returns at all, v is a string. The other outcome is a throw, so code after the call never sees anything else.',
    line: 17,
    members: { str: 'focus', num: 'in', other: 'in' },
    plate: 'v: unknown',
    guard: 'asserts v is string',
    out: [L10, L11, L15],
  },
  {
    title: 'input is unknown',
    caption: "The annotation wins: input holds 'hi', but its type is unknown, the set of every value. No methods are allowed on it yet.",
    line: 20,
    members: { str: 'in', num: 'in', other: 'in' },
    plate: 'input: unknown',
    guard: null,
    value: { on: 'str', label: "'hi'", state: 'idle' },
    out: [L10, L11, L15],
  },
  {
    title: 'Call the assertion',
    caption: 'There is no if here. The call is a statement, and at this line input is still unknown.',
    line: 21,
    members: { str: 'focus', num: 'in', other: 'in' },
    plate: 'input: unknown',
    guard: 'asserts v is string',
    value: { on: 'str', label: "'hi'", state: 'idle' },
    out: [L10, L11, L15, L21],
  },
  {
    title: 'After it: string',
    caption: 'Every line after the call is narrowed, as if the rest of the block were inside an if. toUpperCase() type-checks.',
    line: 22,
    members: { str: 'ok', num: 'out', other: 'out' },
    plate: 'input: string',
    guard: null,
    value: { on: 'str', label: "'hi'", state: 'ok' },
    out: [L10, L11, L15, L21, L22],
  },
  {
    title: 'A predicate that lies',
    caption: 'isText says v is string but returns true for anything. tsc accepts it: the body returns a boolean, and that is all it checks.',
    line: 24,
    members: { str: 'focus', num: 'in', other: 'in' },
    plate: 'v: unknown',
    guard: 'v is string',
    out: [L10, L11, L15, L21, L22],
  },
  {
    title: 'tsc believes it',
    caption:
      'n holds 42, but inside the if tsc narrows n to string because the predicate said so. No error anywhere in the file.',
    line: 28,
    members: { str: 'focus', num: 'out', other: 'out' },
    plate: 'n: string',
    guard: 'v is string',
    value: { on: 'num', label: '42', state: 'idle' },
    out: TSC,
  },
  {
    title: 'Run it: the honest one',
    caption: "The types are erased and the JavaScript runs. The assertion passes for 'hi', so line 22 prints HI.",
    line: 22,
    members: { str: 'ok', num: 'out', other: 'out' },
    plate: 'input: string',
    guard: null,
    value: { on: 'str', label: "'hi'", state: 'ok' },
    out: [...TSC, R1],
  },
  {
    title: 'Run it: the lie',
    caption:
      'isText(42) returns true, the branch runs, and numbers have no toUpperCase. A predicate is a runtime check you write yourself; if it lies, the types lie too.',
    line: 28,
    members: { str: 'focus', num: 'error', other: 'out' },
    plate: 'n: string',
    guard: 'v is string',
    value: { on: 'num', label: '42', state: 'error' },
    out: [...TSC, R1, R2],
  },
]
