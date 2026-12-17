import type { BaseStep } from '../../../components/LessonPlayer'

// Verified with scripts/check-ts.mjs --run (TypeScript 6.0, strict). The panel shows what tsc reports
// (types from ^? queries; the file has no errors) and, prefixed run ·, what the JavaScript printed when it ran.
export const code = `interface User { name: string; age: number }

const body = '{"name":"Ana","age":"41"}';
const data = JSON.parse(body);
const ana = data as User;
console.log(ana.age + 1);

const ben = JSON.parse('{"nick":"ben"}') as User;
try { console.log(ben.name.toUpperCase()); }
catch (e) { console.log(String(e)); }

type Parsed =
  | { ok: true; user: User }
  | { ok: false; error: string };

function parseUser(v: unknown): Parsed {
  if (typeof v !== 'object' || v === null)
    return { ok: false, error: 'not an object' };
  if (!('name' in v) || typeof v.name !== 'string')
    return { ok: false, error: 'bad name' };
  if (!('age' in v) || typeof v.age !== 'number')
    return { ok: false, error: 'bad age' };
  const user = { name: v.name, age: v.age };
  return { ok: true, user };
}

for (const s of [body, '{"name":"Ana","age":41}']) {
  const r = parseUser(JSON.parse(s));
  if (r.ok) console.log(r.user.age + 1);
  else console.log(r.error);
}`

export type Field = 'name' | 'age'

/** in: a runtime value nobody checked · ok: checked, matches its type · bad: contradicts its type */
export type ValueState = 'in' | 'ok' | 'bad'

export interface Token {
  label: string
  state: ValueState
}

export interface Step extends BaseStep {
  /** The type tsc gives the variable at this line, on the plate at the back. */
  plate: string
  /** The raw JSON arriving on the left (null: nothing yet). */
  input: string | null
  /** What stands between the JSON and the User fields: a cast (no runtime code) or a check. */
  gate: { label: string; kind: 'none' | 'check'; active?: boolean } | null
  /** The runtime value sitting in each field of User. */
  values: Partial<Record<Field, Token>>
  /** A value refused by the check stays on the gate. */
  stopped?: Token
  /** Where it went wrong at runtime. */
  ring?: Field
}

const L4 = 'line 4 · data: any'
const L5 = 'line 5 · ana: User'
const L23 = 'line 23 · user: { name: string; age: number; }'
const L29 = 'line 29 · r: { ok: true; user: User; }'
const R1 = 'run · 411'
const R2 = "run · TypeError: Cannot read properties of undefined (reading 'toUpperCase')"
const R3 = 'run · bad age'
const R4 = 'run · 42'

const TSC = [L4, L5, L23, L29]

export const steps: Step[] = [
  {
    title: 'A type for the data',
    caption:
      'User says name is a string and age is a number. That promise lives only in the compiler: after tsc strips the types, nothing of User is left in the JavaScript.',
    line: 1,
    plate: 'User',
    input: null,
    gate: null,
    values: {},
    out: [],
  },
  {
    title: 'JSON.parse returns any',
    caption:
      'The body is text from outside: here age arrived as the string "41". JSON.parse cannot know what is inside, so its return type is any, which switches checking off.',
    line: 4,
    plate: 'data: any',
    input: 'age: "41"',
    gate: { label: 'JSON.parse', kind: 'none' },
    values: {},
    out: [L4],
  },
  {
    title: 'as User: tsc takes your word',
    caption:
      'A cast is not a conversion. It emits no code; it only tells tsc to treat data as a User. Line 8 does the same to an object with no name at all, and tsc is just as happy.',
    line: 5,
    plate: 'ana: User',
    input: 'age: "41"',
    gate: { label: 'as User', kind: 'none', active: true },
    values: { name: { label: '"Ana"', state: 'in' }, age: { label: '"41"', state: 'in' } },
    out: [L4, L5],
  },
  {
    title: 'A check that takes unknown',
    caption:
      'parseUser accepts unknown: every value, but nothing allowed on it until you test it. The any from JSON.parse fits into unknown, and the checking starts again.',
    line: 16,
    plate: 'v: unknown',
    input: 'age: "41"',
    gate: { label: 'parseUser', kind: 'check', active: true },
    values: {},
    out: [L4, L5],
  },
  {
    title: 'Each test narrows v',
    caption:
      "typeof and 'in' are real runtime tests, and tsc narrows on them. After the three ifs, v.name is a string and v.age a number, so user is built without a single cast.",
    line: 23,
    plate: 'user: { name; age }',
    input: 'age: "41"',
    gate: { label: 'parseUser', kind: 'check', active: true },
    values: {},
    out: [L4, L5, L23],
  },
  {
    title: 'The result says which',
    caption:
      'Parsed is a discriminated union. The caller must test r.ok before it can touch r.user. tsc reports no errors in the whole file, the casts included.',
    line: 29,
    plate: 'r: { ok: true; user }',
    input: null,
    gate: { label: 'parseUser', kind: 'check' },
    values: {},
    out: TSC,
  },
  {
    title: 'Run: wrong data, no error',
    caption:
      'Now the JavaScript runs. ana.age holds "41", a string, so + 1 joins text and prints 411. Nothing crashed; the wrong number just walks on into the rest of the program.',
    line: 6,
    plate: 'ana: User',
    input: 'age: "41"',
    gate: { label: 'as User', kind: 'none' },
    values: { name: { label: '"Ana"', state: 'ok' }, age: { label: '"41"', state: 'bad' } },
    ring: 'age',
    out: [...TSC, R1],
  },
  {
    title: 'Run: the cast crashes',
    caption:
      'ben has no name, so ben.name is undefined and toUpperCase throws. The error points at this line, far from the JSON that caused it.',
    line: 9,
    plate: 'ben: User',
    input: 'nick: "ben"',
    gate: { label: 'as User', kind: 'none' },
    values: { name: { label: 'undefined', state: 'bad' }, age: { label: 'undefined', state: 'bad' } },
    ring: 'name',
    out: [...TSC, R1, R2],
  },
  {
    title: 'Run: the check refuses',
    caption:
      'The same body goes through parseUser. typeof "41" is not number, so it returns the error variant. The bad value stops at the edge, with a message that names the field.',
    line: 30,
    plate: 'r: { ok: false }',
    input: 'age: "41"',
    gate: { label: 'parseUser', kind: 'check', active: true },
    values: {},
    stopped: { label: '"41"', state: 'bad' },
    out: [...TSC, R1, R2, R3],
  },
  {
    title: 'Run: good data passes',
    caption:
      'With age 41 every test passes and r.user really is a User. The type and the value agree because code checked them, not because a cast said so. 41 + 1 is 42.',
    line: 29,
    plate: 'r: { ok: true }',
    input: 'age: 41',
    gate: { label: 'parseUser', kind: 'check', active: true },
    values: { name: { label: '"Ana"', state: 'ok' }, age: { label: '41', state: 'ok' } },
    out: [...TSC, R1, R2, R3, R4],
  },
]
