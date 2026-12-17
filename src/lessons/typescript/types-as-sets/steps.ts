import type { BaseStep } from '../../../components/LessonPlayer'

// Verified with scripts/check-ts.mjs (TypeScript 6.0, strict). The panel shows what tsc reports:
// the type of a variable at a line (from a ^? query) and the compiler errors.
export const code = `type A = 'a';
type ABC = 'a' | 'b' | 'c';

const a: A = 'a';
const b: A = 'b';
const abc: ABC = a;
const s: string = abc;
const back: ABC = s;

type Named = { name: string };
type Aged = { age: number };
type Person = Named & Aged;

const ada: Person = { name: 'Ada', age: 36 };
const bob: Person = { name: 'Bob' };

type Both = ABC & ('b' | 'z');
const c: Both = 'c';

type Nothing = string & number;
const n: Nothing = 42;

const val: unknown = ada;
const none: never = val;`

/** Sample values on the floor. 'hi' stands for every other string; bob is { name }, ada is { name, age }. */
export type Value = 'a' | 'b' | 'c' | 'hi' | 'n42' | 'bob' | 'ada' | 'age'

/**
 * in: inside the type in focus · out: outside it · ok: a value being assigned that fits
 * error: a value being assigned that falls outside the target type
 */
export type ValueState = 'in' | 'out' | 'ok' | 'error'

export interface Step extends BaseStep {
  values: Record<Value, ValueState>
  /** The set in focus, printed on the plate behind the values. */
  plate: string
}

const ALL: Value[] = ['a', 'b', 'c', 'hi', 'n42', 'bob', 'ada', 'age']
const vals = (rest: ValueState, set: Partial<Record<Value, ValueState>>) =>
  Object.fromEntries(ALL.map((v) => [v, set[v] ?? rest])) as Record<Value, ValueState>

const Q4 = 'line 4 · a: "a"'
const E5 = `line 5 · error TS2322: Type '"b"' is not assignable to type '"a"'.`
const Q6 = 'line 6 · abc: "a" | "b" | "c"'
const E8 = "line 8 · error TS2322: Type 'string' is not assignable to type 'ABC'."
const Q14 = 'line 14 · ada: Named & Aged'
const E15 =
  "line 15 · error TS2322: Type '{ name: string; }' is not assignable to type 'Person'. Property 'age' is missing in type '{ name: string; }' but required in type 'Aged'."
const E18 = `line 18 · error TS2322: Type '"c"' is not assignable to type '"b"'.`
const E21 = "line 21 · error TS2322: Type '42' is not assignable to type 'never'."
const Q21 = 'line 21 · n: never'
const E24 = "line 24 · error TS2322: Type 'unknown' is not assignable to type 'never'."

export const steps: Step[] = [
  {
    title: 'A literal type is one value',
    caption: "The type 'a' is a set with exactly one member: the string 'a'. Every other value on the floor is outside it.",
    line: 1,
    values: vals('out', { a: 'in' }),
    plate: "A = { 'a' }",
    out: [],
  },
  {
    title: 'A union joins sets',
    caption: "'a' | 'b' | 'c' is the union of three one-value sets: a set of three strings. | means set union, nothing more.",
    line: 2,
    values: vals('out', { a: 'in', b: 'in', c: 'in' }),
    plate: "ABC = {'a','b','c'}",
    out: [],
  },
  {
    title: "'a' is in A",
    caption: "Assigning asks one question: is this value a member of the target set? 'a' is, so the line compiles.",
    line: 4,
    values: vals('out', { a: 'ok' }),
    plate: "'a' ∈ A",
    out: [Q4],
  },
  {
    title: "'b' is not",
    caption: "'b' is a perfectly good string, but it is not in the set A. The error names both sets.",
    line: 5,
    values: vals('out', { a: 'in', b: 'error' }),
    plate: "'b' ∉ A",
    out: [Q4, E5],
  },
  {
    title: 'Assignability is subset',
    caption:
      'Now the source is a type, not a value. A fits ABC because every value A allows is also in ABC. Source ⊆ target is the whole rule.',
    line: 6,
    values: vals('out', { a: 'ok', b: 'in', c: 'in' }),
    plate: 'A ⊆ ABC',
    out: [Q4, E5, Q6],
  },
  {
    title: 'ABC fits string',
    caption: "string is the set of every string, drawn here as 'hi'. All three members of ABC are inside it, so a wider target accepts them.",
    line: 7,
    values: vals('out', { a: 'ok', b: 'ok', c: 'ok', hi: 'in' }),
    plate: 'ABC ⊆ string',
    out: [Q4, E5, Q6],
  },
  {
    title: 'string does not fit ABC',
    caption:
      "tsc doesn't know which string s holds. It only knows string contains values like 'hi' that ABC lacks, so string is not a subset.",
    line: 8,
    values: vals('out', { a: 'in', b: 'in', c: 'in', hi: 'error' }),
    plate: 'string ⊄ ABC',
    out: [Q4, E5, Q6, E8],
  },
  {
    title: 'An object type is a set too',
    caption: '{ name: string } is the set of every object with a string name. bob has one, ada has one. Extra properties do not leave the set.',
    line: 10,
    values: vals('out', { bob: 'in', ada: 'in' }),
    plate: 'Named: has a name',
    out: [Q4, E5, Q6, E8],
  },
  {
    title: '& means both',
    caption:
      'Named & Aged is the intersection: objects that are in both sets, so they need name and age. More requirements, fewer values. Only ada qualifies.',
    line: 12,
    values: vals('out', { ada: 'in' }),
    plate: 'Named & Aged',
    out: [Q4, E5, Q6, E8],
  },
  {
    title: 'ada is in Person',
    caption: 'The literal has both properties, so it sits in the overlap. tsc reports the type as Named & Aged.',
    line: 14,
    values: vals('out', { ada: 'ok' }),
    plate: 'ada ∈ Person',
    out: [Q4, E5, Q6, E8, Q14],
  },
  {
    title: 'bob is only in Named',
    caption: 'bob is in Named but not in Aged, so it is outside their intersection. The error points at the half it misses: age.',
    line: 15,
    values: vals('out', { ada: 'in', bob: 'error' }),
    plate: 'bob ∉ Person',
    out: [Q4, E5, Q6, E8, Q14, E15],
  },
  {
    title: 'Intersecting literals',
    caption: "On a union of literals, & keeps only the members both sides share. ABC & ('b' | 'z') is just 'b', so 'c' is rejected.",
    line: 18,
    values: vals('out', { b: 'in', c: 'error' }),
    plate: "Both = 'b'",
    out: [Q4, E5, Q6, E8, Q14, E15, E18],
  },
  {
    title: 'No overlap: never',
    caption:
      'No value is a string and a number at once. The intersection is the empty set, which TypeScript calls never. Not even 42 fits.',
    line: 21,
    values: vals('out', { n42: 'error' }),
    plate: 'string & number = ∅',
    out: [Q4, E5, Q6, E8, Q14, E15, E18, E21, Q21],
  },
  {
    title: 'unknown holds everything',
    caption: 'unknown is the top set: every value is a member, so anything can be assigned to it. ada goes in without a check.',
    line: 23,
    values: vals('in', { ada: 'ok' }),
    plate: 'unknown: all values',
    out: [Q4, E5, Q6, E8, Q14, E15, E18, E21, Q21],
  },
  {
    title: 'never holds nothing',
    caption:
      'never is the bottom set: it has no members, so no value fits. unknown could be any of them, so unknown ⊄ never.',
    line: 24,
    values: vals('error', {}),
    plate: 'never = ∅',
    out: [Q4, E5, Q6, E8, Q14, E15, E18, E21, Q21, E24],
  },
]
