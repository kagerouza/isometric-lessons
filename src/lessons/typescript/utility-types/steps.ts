import type { BaseStep } from '../../../components/LessonPlayer'

// Verified with scripts/check-ts.mjs (TypeScript 6.0, strict). The panel shows what tsc reports.
// Type aliases can't be hovered by the script, so each result was read from a
// `declare const v: Alias` query and is printed here as `Alias = …`.
export const code = `type User = {
  id: number; name: string; email: string;
};

type MyPartial<T> = { [K in keyof T]?: T[K] };
type Draft = MyPartial<User>;

type MyPick<T, K extends keyof T> =
  { [P in K]: T[P] };
type Card = MyPick<User, 'id' | 'name'>;

type MyExclude<T, U> = T extends U ? never : T;
type Keys = MyExclude<keyof User, 'email'>;

type MyOmit<T, K extends keyof any> =
  MyPick<T, MyExclude<keyof T, K>>;
type Public = MyOmit<User, 'email'>;

type MyRecord<K extends keyof any, V> =
  { [P in K]: V };
type Perms = MyRecord<'admin' | 'guest', boolean>;

type Typo = MyOmit<User, 'emial'>;
type Typo2 = MyPick<User, 'emial'>;`

/**
 * in: part of the input type · focus: what the utility is looking at now
 * result: in the output type · error: rejected by the compiler · drop: filtered out
 */
export type CellState = 'in' | 'focus' | 'result' | 'error' | 'drop'

export interface Cell {
  id: string
  label: string
  state: CellState
  /** Ids of the input cells this output cell came from (drawn as links). */
  from?: string[]
}

export interface Step extends BaseStep {
  /** The utility being evaluated, printed on the plate behind the rows. */
  head: string
  /** Back row: the input (User's properties, or a union of keys). */
  a: Cell[]
  /** Front row: what comes out. */
  b: Cell[]
}

const c = (id: string, label: string, state: CellState, from?: string[]): Cell => ({ id, label, state, from })

const user = (id: CellState, name: CellState, email: CellState) => [
  c('id', 'id: number', id),
  c('name', 'name: string', name),
  c('email', 'email: string', email),
]
const keys = (id: CellState, name: CellState, email: CellState) => [
  c('id', "'id'", id),
  c('name', "'name'", name),
  c('email', "'email'", email),
]
const roles = (s: CellState) => [c('admin', "'admin'", s), c('guest', "'guest'", s)]

const DRAFT = 'line 6 · Draft = { id?: number | undefined; name?: string | undefined; email?: string | undefined; }'
const CARD = 'line 10 · Card = { id: number; name: string; }'
const KEYS = 'line 13 · Keys = "id" | "name"'
const PUBLIC = 'line 17 · Public = { id: number; name: string; }'
const PERMS = 'line 21 · Perms = { admin: boolean; guest: boolean; }'
const TYPO = 'line 23 · Typo = { id: number; name: string; email: string; }'
const E24 = `line 24 · error TS2344: Type '"emial"' does not satisfy the constraint 'keyof User'.`

export const steps: Step[] = [
  {
    title: 'The input: User',
    caption: 'An object type with three keys. Every utility below takes it apart by its keys and builds a new object type.',
    line: 1,
    head: 'User',
    a: user('in', 'in', 'in'),
    b: [],
    out: [],
  },
  {
    title: 'Partial: a mapped type',
    caption: 'K in keyof T loops over every key of T. For each one it writes the same value type T[K], and the ? marks it optional.',
    line: 5,
    head: '{ [K in keyof T]?: T[K] }',
    a: user('focus', 'focus', 'focus'),
    b: [],
    out: [],
  },
  {
    title: 'Draft: every key optional',
    caption: 'Same three keys, same value types, each now optional. Under strict, an optional key also accepts undefined, so tsc prints | undefined.',
    line: 6,
    head: 'MyPartial<User>',
    a: user('in', 'in', 'in'),
    b: [
      c('p-id', 'id?: number', 'result', ['id']),
      c('p-name', 'name?: string', 'result', ['name']),
      c('p-email', 'email?: string', 'result', ['email']),
    ],
    out: [DRAFT],
  },
  {
    title: 'Pick loops over K, not keyof T',
    caption: 'The only change from Partial: the loop runs over K, a subset of the keys. K extends keyof T makes sure you only ask for keys that exist.',
    line: 8,
    head: '{ [P in K]: T[P] }',
    a: user('focus', 'focus', 'in'),
    b: [],
    out: [DRAFT],
  },
  {
    title: 'Card: two keys kept',
    caption: "K is 'id' | 'name', so the loop visits two keys. email is never visited and simply isn't in the result.",
    line: 10,
    head: "MyPick<User, 'id' | 'name'>",
    a: user('in', 'in', 'drop'),
    b: [c('k-id', 'id: number', 'result', ['id']), c('k-name', 'name: string', 'result', ['name'])],
    out: [DRAFT, CARD],
  },
  {
    title: 'Exclude: a conditional type',
    caption: 'Exclude works on unions, not objects. A naked T in T extends U distributes: the condition runs once per member.',
    line: 12,
    head: 'T extends U ? never : T',
    a: keys('focus', 'focus', 'focus'),
    b: [],
    out: [DRAFT, CARD],
  },
  {
    title: "Keys: 'email' becomes never",
    caption: "'id' and 'name' don't extend 'email', so they stay. 'email' does, so it becomes never, and never vanishes from a union.",
    line: 13,
    head: "MyExclude<keyof User, …>",
    a: keys('in', 'in', 'drop'),
    b: [c('x-id', "'id'", 'result', ['id']), c('x-name', "'name'", 'result', ['name'])],
    out: [DRAFT, CARD, KEYS],
  },
  {
    title: 'Omit = Pick + Exclude',
    caption: 'Omit has no loop of its own. It computes the keys to keep with Exclude, then hands them to Pick.',
    line: 15,
    head: 'MyPick<T, MyExclude<…>>',
    a: user('focus', 'focus', 'drop'),
    b: [],
    out: [DRAFT, CARD, KEYS],
  },
  {
    title: 'Public: email removed',
    caption: 'Exclude turns keyof User into \'id\' | \'name\', Pick keeps those two. Same shape as Card, reached from the other side.',
    line: 17,
    head: "MyOmit<User, 'email'>",
    a: user('in', 'in', 'drop'),
    b: [c('o-id', 'id: number', 'result', ['id']), c('o-name', 'name: string', 'result', ['name'])],
    out: [DRAFT, CARD, KEYS, PUBLIC],
  },
  {
    title: 'Record: keys from anywhere',
    caption: 'Record has no T to read keys from. You pass the keys yourself, and every one gets the same value type V.',
    line: 19,
    head: '{ [P in K]: V }',
    a: roles('focus'),
    b: [],
    out: [DRAFT, CARD, KEYS, PUBLIC],
  },
  {
    title: 'Perms: one key per member',
    caption: "The union 'admin' | 'guest' becomes two required keys, both boolean.",
    line: 21,
    head: 'MyRecord<…, boolean>',
    a: roles('in'),
    b: [c('r-admin', 'admin: boolean', 'result', ['admin']), c('r-guest', 'guest: boolean', 'result', ['guest'])],
    out: [DRAFT, CARD, KEYS, PUBLIC, PERMS],
  },
  {
    title: 'A typo in Omit: no error',
    caption: "Omit's K only has to be some key type, not a key of User. 'emial' matches nothing, nothing is excluded, and you get all of User back.",
    line: 23,
    head: "MyOmit<User, 'emial'>",
    a: user('in', 'in', 'in'),
    b: [
      c('t-id', 'id: number', 'result', ['id']),
      c('t-name', 'name: string', 'result', ['name']),
      c('t-email', 'email: string', 'result', ['email']),
    ],
    out: [DRAFT, CARD, KEYS, PUBLIC, PERMS, TYPO],
  },
  {
    title: 'The same typo in Pick: caught',
    caption: "Pick's K extends keyof T, so 'emial' fails the constraint. The built-in Omit has the same loose K as ours.",
    line: 24,
    head: "MyPick<User, 'emial'>",
    a: user('in', 'in', 'in'),
    b: [c('t-bad', "'emial'", 'error')],
    out: [DRAFT, CARD, KEYS, PUBLIC, PERMS, TYPO, E24],
  },
]
