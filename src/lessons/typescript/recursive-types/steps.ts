import type { BaseStep } from '../../../components/LessonPlayer'

// Verified with scripts/check-ts.mjs (TypeScript 6.0, strict). The panel shows what tsc reports.
// Type aliases can't be hovered by the script, so Three and Max were read from a
// `declare const v: Alias` query and are printed here as `Alias = …`.
export const code = `type Json =
  | string | number | boolean | null
  | Json[]
  | { [key: string]: Json };

const ok: Json = { a: [1, { b: null }] };
const bad: Json = { a: () => 1 };

type DeepReadonly<T> = {
  readonly [K in keyof T]: DeepReadonly<T[K]>;
};
type Cfg = { db: { host: string; port: number } };
declare const cfg: DeepReadonly<Cfg>;
cfg.db.port = 1;

type Build<N extends number, T extends 0[] = []> =
  T['length'] extends N ? T : Build<N, [...T, 0]>;
type Three = Build<3>;
type Max = Build<999>['length'];
type Huge = Build<1000>;`

/**
 * in: a level already expanded · focus: the level being expanded now
 * result: finished, matches · error: rejected · lazy: written down but not expanded yet
 */
export type LevelState = 'in' | 'focus' | 'result' | 'error' | 'lazy'

export interface Level {
  id: string
  label: string
  state: LevelState
}

export interface Step extends BaseStep {
  /** What is being evaluated, on the plate in front of the tower. */
  head: string
  /** Nesting levels, bottom (outermost) first. */
  levels: Level[]
  /** The final type, once there is one. */
  result?: { label: string; state: LevelState }
}

const l = (id: string, label: string, state: LevelState): Level => ({ id, label, state })

const OK = 'line 6 · ok: string | number | boolean | Json[] | { [key: string]: Json; } | null'
const E7 =
  "line 7 · error TS2322: Type '{ a: () => number; }' is not assignable to type 'Json'. Types of property 'a' are incompatible. Type '() => number' is not assignable to type 'Json | undefined'."
const CFG = 'line 13 · cfg: { readonly db: DeepReadonly<{ host: string; port: number; }>; }'
const DB = 'line 14 · db: { readonly host: string; readonly port: number; }'
const E14 = "line 14 · error TS2540: Cannot assign to 'port' because it is a read-only property."
const THREE = 'line 18 · Three = [0, 0, 0]'
const MAX = 'line 19 · Max = 999'
const E20 = 'line 20 · error TS2589: Type instantiation is excessively deep and possibly infinite.'

const build = (n: number, upTo: number, last: LevelState) =>
  ['[]', '[0]', '[0, 0]', '[0, 0, 0]'].slice(0, upTo + 1).map((t, i) => l(`b${i}`, `Build<${n}, ${t}>`, i === upTo ? last : 'in'))

export const steps: Step[] = [
  {
    title: 'A type that names itself',
    caption: 'Json lists the primitives, then arrays of Json and objects whose values are Json. The name is used inside its own definition.',
    line: 1,
    head: 'Json',
    levels: [l('j0', 'Json', 'focus'), l('j1', 'Json[] · { [k]: Json }', 'lazy')],
    out: [],
  },
  {
    title: 'Checked one level at a time',
    caption: 'The checker never unrolls Json in full. It walks the value: object, then array, then object, then null, re-reading Json at each level.',
    line: 6,
    head: 'ok: Json',
    levels: [l('j0', '{ a: … }', 'result'), l('j1', '[1, { b: null }]', 'result'), l('j2', '{ b: null }', 'result'), l('j3', 'null', 'result')],
    result: { label: 'ok', state: 'result' },
    out: [OK],
  },
  {
    title: 'A function is not Json',
    caption: "At the second level the checker meets () => 1. It is none of Json's members, so the whole value is rejected.",
    line: 7,
    head: 'bad: Json',
    levels: [l('j0', '{ a: … }', 'in'), l('j1', '() => 1', 'error')],
    result: { label: 'TS2322', state: 'error' },
    out: [OK, E7],
  },
  {
    title: 'A recursive mapped type',
    caption: 'DeepReadonly marks every key readonly, then applies itself to each value. On a primitive a mapped type returns the primitive, which stops it.',
    line: 9,
    head: 'DeepReadonly<T>',
    levels: [l('d0', 'readonly [K]: …', 'focus'), l('d1', 'DeepReadonly<T[K]>', 'lazy')],
    out: [OK, E7],
  },
  {
    title: 'Expanded lazily',
    caption: 'Hover cfg: only the top level is spelled out. The inner object still reads DeepReadonly<…>, a promise to expand it when someone looks inside.',
    line: 13,
    head: 'DeepReadonly<Cfg>',
    levels: [l('d0', '{ readonly db: … }', 'result'), l('d1', 'DeepReadonly<…>', 'lazy')],
    out: [OK, E7, CFG],
  },
  {
    title: 'Look inside, it expands',
    caption: 'Reading cfg.db makes the checker expand the next level: host and port are readonly too. Their values are primitives, so recursion stops there.',
    line: 14,
    head: 'cfg.db',
    levels: [l('d0', '{ readonly db: … }', 'in'), l('d1', 'readonly host, port', 'result'), l('d2', 'string · number', 'in')],
    out: [OK, E7, CFG, DB],
  },
  {
    title: 'Readonly, two levels down',
    caption: 'A plain Readonly would only protect db itself. Because the type recursed, the nested port is readonly as well.',
    line: 14,
    head: 'cfg.db.port = 1',
    levels: [l('d0', '{ readonly db: … }', 'in'), l('d1', 'readonly host, port', 'error'), l('d2', 'string · number', 'in')],
    result: { label: 'TS2540', state: 'error' },
    out: [OK, E7, CFG, DB, E14],
  },
  {
    title: 'A loop with a counter',
    caption: "Types have no loops, so Build recurses. T is a tuple used as a counter: if its length is N, stop and return T; otherwise call Build with one more 0.",
    line: 16,
    head: 'Build<N, T>',
    levels: [l('b0', "T['length'] extends N ?", 'focus')],
    out: [OK, E7, CFG, DB, E14],
  },
  {
    title: 'Build<3>: start empty',
    caption: 'T defaults to []. Its length is 0, which is not 3, so the false branch runs.',
    line: 18,
    head: 'Build<3>',
    levels: build(3, 0, 'focus'),
    out: [OK, E7, CFG, DB, E14],
  },
  {
    title: 'One more 0',
    caption: 'The false branch instantiates Build again with [...T, 0]. Length 1, still not 3: another level.',
    line: 17,
    head: 'Build<3>',
    levels: build(3, 1, 'focus'),
    out: [OK, E7, CFG, DB, E14],
  },
  {
    title: 'And another',
    caption: 'Length 2. Each level is a new instantiation the checker has to keep track of.',
    line: 17,
    head: 'Build<3>',
    levels: build(3, 2, 'focus'),
    out: [OK, E7, CFG, DB, E14],
  },
  {
    title: 'Length 3: stop',
    caption: "T['length'] is now 3, the true branch returns T. Three is a tuple of three zeros, and its length is the number 3 as a type.",
    line: 18,
    head: 'Build<3>',
    levels: build(3, 3, 'result'),
    result: { label: '[0, 0, 0]', state: 'result' },
    out: [OK, E7, CFG, DB, E14, THREE],
  },
  {
    title: '999 levels still work',
    caption: 'Build calls itself in tail position, the whole false branch, so the checker loops instead of nesting. That allows up to 1000 instantiations.',
    line: 19,
    head: "Build<999>['length']",
    levels: [l('b0', 'Build<999, []>', 'in'), l('b1', '… 997 more …', 'in'), l('b2', 'length 999', 'result')],
    result: { label: '999', state: 'result' },
    out: [OK, E7, CFG, DB, E14, THREE, MAX],
  },
  {
    title: 'The compiler stops',
    caption: 'Build<1000> needs one level too many. tsc gives up with TS2589 and the type becomes any. It is a fixed limit, not a sign your type is wrong.',
    line: 20,
    head: 'Build<1000>',
    levels: [l('b0', 'Build<1000, []>', 'in'), l('b1', '… 998 more …', 'in'), l('b2', 'depth limit', 'error')],
    result: { label: 'TS2589', state: 'error' },
    out: [OK, E7, CFG, DB, E14, THREE, MAX, E20],
  },
]
