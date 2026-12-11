import type { BaseStep } from '../../../components/LessonPlayer'

// Verified with scripts/check-ts.mjs (TypeScript 5.8, strict). The panel shows what tsc reports.
// Type aliases can't be hovered by the script, so each result was read from a
// `declare const v: Alias` query and is printed here as `Alias = …`.
export const code = `type Key = 'click' | 'focus';
type Handler = \`on\${Capitalize<Key>}\`;

type Phase = 'start' | 'end';
type Full = \`\${Key}-\${Phase}\`;

type Params<S> =
  S extends \`\${string}:\${infer P}/\${infer Rest}\`
    ? P | Params<\`/\${Rest}\`>
    : S extends \`\${string}:\${infer P}\`
      ? P
      : never;

type R = Params<'/users/:id/posts/:postId'>;
type Obj = { [K in R]: string };

function on(name: Handler) {}
on('onClick');
on('onclick');`

/**
 * in: a string piece or union member going in · focus: what the template is working on now
 * result: in the resulting string type · error: rejected · drop: matched but thrown away
 */
export type CellState = 'in' | 'focus' | 'result' | 'error' | 'drop'

export interface Cell {
  id: string
  label: string
  state: CellState
  /** Ids of the input cells this output cell is built from (drawn as links). */
  from?: string[]
}

export interface Step extends BaseStep {
  /** The template or type being evaluated, printed on the plate behind the rows. */
  head: string
  /** Back row: union members or pieces of a string. */
  a: Cell[]
  /** Front row: the strings that come out. */
  b: Cell[]
}

const c = (id: string, label: string, state: CellState, from?: string[]): Cell => ({ id, label, state, from })
const route = (s1: CellState, s2: CellState, s3: CellState, s4: CellState) => [
  c('r1', "'/users/'", s1),
  c('r2', "':id'", s2),
  c('r3', "'/posts/'", s3),
  c('r4', "':postId'", s4),
]

const HANDLER = 'line 2 · Handler = "onClick" | "onFocus"'
const FULL = 'line 5 · Full = "click-start" | "click-end" | "focus-start" | "focus-end"'
const R = 'line 14 · R = "id" | "postId"'
const OBJ = 'line 15 · Obj = { id: string; postId: string; }'
const E19 = `line 19 · error TS2345: Argument of type '"onclick"' is not assignable to parameter of type '"onClick" | "onFocus"'.`

export const steps: Step[] = [
  {
    title: 'A union of keys',
    caption: 'Key is a union of two string literals. Everything below builds new strings out of these two pieces.',
    line: 1,
    head: 'Key',
    a: [c('click', "'click'", 'in'), c('focus', "'focus'", 'in')],
    b: [],
    out: [],
  },
  {
    title: 'Capitalize each member',
    caption: 'Capitalize is a built-in string type: it uppercases the first letter. Given a union, it maps over each member.',
    line: 2,
    head: 'Capitalize<Key>',
    a: [c('click', "'click'", 'focus'), c('focus', "'focus'", 'focus')],
    b: [c('h-click', "'Click'", 'focus', ['click']), c('h-focus', "'Focus'", 'focus', ['focus'])],
    out: [],
  },
  {
    title: "Snap 'on' in front",
    caption: 'A template literal type glues fixed text and type holes together, like a template string at runtime, but the result is a type.',
    line: 2,
    head: '`on${Capitalize<Key>}`',
    a: [c('click', "'click'", 'in'), c('focus', "'focus'", 'in')],
    b: [c('h-click', "'onClick'", 'result', ['click']), c('h-focus', "'onFocus'", 'result', ['focus'])],
    out: [HANDLER],
  },
  {
    title: 'A second union',
    caption: 'Phase adds two more members. Now there are two holes to fill, each from its own union.',
    line: 4,
    head: 'Phase',
    a: [c('click', "'click'", 'in'), c('focus', "'focus'", 'in'), c('start', "'start'", 'in'), c('end', "'end'", 'in')],
    b: [],
    out: [HANDLER],
  },
  {
    title: 'Two holes: every combination',
    caption: 'With a union in each hole, TypeScript builds the cross product: 2 keys × 2 phases = 4 strings. Three unions of 10 would make 1000.',
    line: 5,
    head: '`${Key}-${Phase}`',
    a: [c('click', "'click'", 'focus'), c('focus', "'focus'", 'focus'), c('start', "'start'", 'focus'), c('end', "'end'", 'focus')],
    b: [
      c('cs', "'click-start'", 'result', ['click', 'start']),
      c('ce', "'click-end'", 'result', ['click', 'end']),
      c('fs', "'focus-start'", 'result', ['focus', 'start']),
      c('fe', "'focus-end'", 'result', ['focus', 'end']),
    ],
    out: [HANDLER, FULL],
  },
  {
    title: 'Now take a string apart',
    caption: 'Params will be called with a route. Read as pieces, it has fixed path parts and two :params we want as a union.',
    line: 7,
    head: 'Params<S>',
    a: route('in', 'in', 'in', 'in'),
    b: [],
    out: [HANDLER, FULL],
  },
  {
    title: 'Match the first :param',
    caption: "The pattern reads left to right. ${string} swallows '/users/', infer P takes everything up to the next '/', so P = 'id', and Rest is the remainder.",
    line: 8,
    head: '…:${infer P}/${infer Rest}',
    a: route('drop', 'focus', 'in', 'in'),
    b: [c('p-id', "P = 'id'", 'focus', ['r2'])],
    out: [HANDLER, FULL],
  },
  {
    title: 'Keep P, recurse on the rest',
    caption: "The true branch returns P, unioned with Params of the rest. 'id' is kept; the type calls itself on '/posts/:postId'.",
    line: 9,
    head: "Params<'/posts/:postId'>",
    a: [c('r3', "'/posts/'", 'in'), c('r4', "':postId'", 'in')],
    b: [c('p-id', "'id'", 'result')],
    out: [HANDLER, FULL],
  },
  {
    title: 'Last :param: no slash after it',
    caption: "The first pattern needs a '/' after the param and fails. The second has no slash, so infer P takes the rest: 'postId'.",
    line: 10,
    head: '`${string}:${infer P}`',
    a: [c('r3', "'/posts/'", 'drop'), c('r4', "':postId'", 'focus')],
    b: [c('p-id', "'id'", 'result'), c('p-post', "P = 'postId'", 'focus', ['r4'])],
    out: [HANDLER, FULL],
  },
  {
    title: 'The params, as a union',
    caption: "Nothing is left to match, so recursion ends. R collects both captures: 'id' | 'postId'.",
    line: 14,
    head: "Params<'/users/…'>",
    a: route('in', 'in', 'in', 'in'),
    b: [c('p-id', "'id'", 'result', ['r2']), c('p-post', "'postId'", 'result', ['r4'])],
    out: [HANDLER, FULL, R],
  },
  {
    title: 'Union → object keys',
    caption: 'A mapped type turns the union into an object with one string property per param: the shape a router hands you.',
    line: 15,
    head: '{ [K in R]: string }',
    a: [c('p-id', "'id'", 'in'), c('p-post', "'postId'", 'in')],
    b: [c('o-id', 'id: string', 'result', ['p-id']), c('o-post', 'postId: string', 'result', ['p-post'])],
    out: [HANDLER, FULL, R, OBJ],
  },
  {
    title: 'A handler name that matches',
    caption: "name only accepts members of Handler. 'onClick' is one of them.",
    line: 18,
    head: 'name: Handler',
    a: [c('h-click', "'onClick'", 'in'), c('h-focus', "'onFocus'", 'in')],
    b: [c('arg', "'onClick'", 'result', ['h-click'])],
    out: [HANDLER, FULL, R, OBJ],
  },
  {
    title: 'One wrong letter',
    caption: "'onclick' is not 'onClick'. String literal types compare exactly, so the misspelled event name is caught at compile time.",
    line: 19,
    head: 'name: Handler',
    a: [c('h-click', "'onClick'", 'in'), c('h-focus', "'onFocus'", 'in')],
    b: [c('arg', "'onclick'", 'error')],
    out: [HANDLER, FULL, R, OBJ, E19],
  },
]
