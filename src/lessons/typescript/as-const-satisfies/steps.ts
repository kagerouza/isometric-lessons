import type { BaseStep } from '../../../components/LessonPlayer'

// Verified with scripts/check-ts.mjs (TypeScript 5.8, strict). The panel shows what tsc reports.
export const code = `let a = 'get';
const b = 'get';
const obj = { method: 'get', retries: 3 };
const frozen = { method: 'get', retries: 3 } as const;
const list = ['get', 'post'] as const;

type Route = { path: string; method: 'get' | 'post' };

const annotated: Record<string, Route> = {
  home: { path: '/', method: 'get' },
};
const r1 = annotated.hmoe;

const routes = {
  home: { path: '/', method: 'get' },
  login: { path: '/login', method: 'post' },
} satisfies Record<string, Route>;
const m = routes.home.method;
const r2 = routes.hmoe;

const typo = {
  home: { path: '/', methd: 'get' },
} satisfies Record<string, Route>;`

/**
 * focus: the value being typed now · in: part of a declared type
 * kept: a literal kept precise · wide: widened, the literal is lost · error: rejected
 */
export type CellState = 'focus' | 'in' | 'kept' | 'wide' | 'error'

export interface Cell {
  id: string
  label: string
  state: CellState
  from?: string[]
}

export interface Step extends BaseStep {
  /** The declaration being checked, on the plate behind the rows. */
  head: string
  /** Back row: the values written in the code. */
  a: Cell[]
  /** Front row: the type TypeScript keeps for them. */
  b: Cell[]
}

const c = (id: string, label: string, state: CellState, from?: string[]): Cell => ({ id, label, state, from })

const A = 'line 1 · a: string'
const B = 'line 2 · b: "get"'
const OBJ = 'line 3 · obj: { method: string; retries: number; }'
const FROZEN = 'line 4 · frozen: { readonly method: "get"; readonly retries: 3; }'
const LIST = 'line 5 · list: readonly ["get", "post"]'
const ANN = 'line 9 · annotated: { [x: string]: Route; }'
const R1 = 'line 12 · r1: { path: string; method: "get" | "post"; }'
const ROUTES = 'line 14 · routes: { home: { path: string; method: "get"; }; login: { path: string; method: "post"; }; }'
const M = 'line 18 · m: "get"'
const E19 =
  `line 19 · error TS2339: Property 'hmoe' does not exist on type '{ home: { path: string; method: "get"; }; login: { path: string; method: "post"; }; }'.`
const E22 =
  "line 22 · error TS2561: Object literal may only specify known properties, but 'methd' does not exist in type 'Route'. Did you mean to write 'method'?"

const W = [A, B, OBJ, FROZEN, LIST]

export const steps: Step[] = [
  {
    title: 'let widens the literal',
    caption: "The value is 'get', but a let can be reassigned later. TypeScript widens the literal type to string, so a = 'post' stays legal.",
    line: 1,
    head: 'let a',
    a: [c('v1', "'get'", 'focus')],
    b: [c('t1', 'string', 'wide', ['v1'])],
    out: [A],
  },
  {
    title: 'const keeps it',
    caption: "A const can never hold anything else, so its type is the literal itself: \"get\". No widening.",
    line: 2,
    head: 'const b',
    a: [c('v1', "'get'", 'focus')],
    b: [c('t1', "'get'", 'kept', ['v1'])],
    out: [A, B],
  },
  {
    title: 'Object properties widen',
    caption: 'The object is const, but its properties are not: obj.method = \'put\' is allowed at runtime. So each property widens, even inside a const.',
    line: 3,
    head: 'const obj = { … }',
    a: [c('v1', "'get'", 'focus'), c('v2', '3', 'focus')],
    b: [c('t1', 'method: string', 'wide', ['v1']), c('t2', 'retries: number', 'wide', ['v2'])],
    out: [A, B, OBJ],
  },
  {
    title: 'as const: readonly literals',
    caption: 'as const tells TypeScript the value will never change: every property becomes readonly and every literal is kept as it is.',
    line: 4,
    head: '{ … } as const',
    a: [c('v1', "'get'", 'focus'), c('v2', '3', 'focus')],
    b: [c('t1', "readonly 'get'", 'kept', ['v1']), c('t2', 'readonly 3', 'kept', ['v2'])],
    out: [A, B, OBJ, FROZEN],
  },
  {
    title: 'Arrays become readonly tuples',
    caption: "Without as const this would be string[]. With it, the length and each position are fixed: readonly [\"get\", \"post\"].",
    line: 5,
    head: '[ … ] as const',
    a: [c('v1', "'get'", 'focus'), c('v2', "'post'", 'focus')],
    b: [c('t1', "[0]: 'get'", 'kept', ['v1']), c('t2', "[1]: 'post'", 'kept', ['v2'])],
    out: W,
  },
  {
    title: 'A type to check against',
    caption: 'Route says what a route must look like. Now compare two ways of making an object conform to it.',
    line: 7,
    head: 'Route',
    a: [c('path', 'path: string', 'in'), c('method', "'get' | 'post'", 'in')],
    b: [],
    out: W,
  },
  {
    title: 'An annotation replaces the type',
    caption: 'The object is checked against Record<string, Route>, and then that is its type. The key home is forgotten: any string is a key now.',
    line: 9,
    head: 'annotated: Record<…>',
    a: [c('home', 'home: { … }', 'focus')],
    b: [c('rec', 'string → Route', 'wide', ['home'])],
    out: [...W, ANN],
  },
  {
    title: 'A typo nobody catches',
    caption: 'annotated.hmoe is a valid string key, so tsc hands you a Route. At runtime it is undefined.',
    line: 12,
    head: 'annotated.hmoe',
    a: [c('hmoe', "'hmoe'", 'focus')],
    b: [c('rec', 'Route, no error', 'in', ['hmoe'])],
    out: [...W, ANN, R1],
  },
  {
    title: 'satisfies checks, then steps aside',
    caption: "Each value is checked against Route, as before. But the variable keeps the object's own type: both keys, and method narrowed to its literal.",
    line: 14,
    head: 'satisfies Record<…>',
    a: [c('home', 'home', 'focus'), c('login', 'login', 'focus')],
    b: [c('k-home', "method: 'get'", 'kept', ['home']), c('k-login', "method: 'post'", 'kept', ['login'])],
    out: [...W, ANN, R1, ROUTES],
  },
  {
    title: 'The literal survives',
    caption: "routes.home.method is \"get\", not string, and not 'get' | 'post'. Route's union served as context, so the literal was not widened.",
    line: 18,
    head: 'routes.home.method',
    a: [c('home', 'home', 'in'), c('login', 'login', 'in')],
    b: [c('k-home', "'get'", 'kept', ['home'])],
    out: [...W, ANN, R1, ROUTES, M],
  },
  {
    title: 'And now the typo is caught',
    caption: 'routes only has home and login, so hmoe is an error instead of a silent undefined.',
    line: 19,
    head: 'routes.hmoe',
    a: [c('home', 'home', 'in'), c('login', 'login', 'in')],
    b: [c('bad', "'hmoe'", 'error')],
    out: [...W, ANN, R1, ROUTES, M, E19],
  },
  {
    title: 'satisfies still checks the shape',
    caption: 'A misspelled property inside the object fails the check against Route, with a suggestion. You keep the precise type and the safety net.',
    line: 22,
    head: 'satisfies Record<…>',
    a: [c('path', "path: '/'", 'in'), c('methd', "methd: 'get'", 'error')],
    b: [c('bad', 'TS2561', 'error', ['methd'])],
    out: [...W, ANN, R1, ROUTES, M, E19, E22],
  },
]
