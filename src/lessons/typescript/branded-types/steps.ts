import type { BaseStep } from '../../../components/LessonPlayer'

// Verified with scripts/check-ts.mjs (TypeScript 5.8, strict, --run). The panel shows what tsc
// reports (types from ^? queries, errors trimmed after their first sentence) and the runtime output.
export const code = `type UserId = string & {
  readonly __brand: 'UserId';
};
type OrderId = string & {
  readonly __brand: 'OrderId';
};

function toUserId(raw: string): UserId {
  if (!raw.startsWith('u_')) throw new Error(raw);
  return raw as UserId;
}
function toOrderId(raw: string): OrderId {
  return raw as OrderId;
}

function loadUser(id: UserId) {
  return \`user \${id}\`;
}

const u = toUserId('u_42');
const o = toOrderId('o_7');

loadUser(u);
loadUser(o);
loadUser('u_42');

const s: string = u;
console.log(u, typeof u);`

/** raw: a plain string · user: a UserId · order: an OrderId */
export type Col = 'raw' | 'user' | 'order'

/**
 * hidden: not on the floor yet · type: exists in the types · focus: what this line works on
 * ok: accepted by the check · error: rejected · runtime: the running program (brand erased)
 */
export type ColState = 'hidden' | 'type' | 'focus' | 'ok' | 'error' | 'runtime'

export interface ColView {
  state: ColState
  /** Front-face label of the string block. */
  label: string
}

export interface Step extends BaseStep {
  cols: Record<Col, ColView>
  /** What is being checked at this line, printed on the plate behind the row. */
  gate: string
}

const R10 = 'line 10 · raw: string'
const U20 = 'line 20 · u: string & { readonly __brand: "UserId"; }'
const O21 = 'line 21 · o: string & { readonly __brand: "OrderId"; }'
const E24 = "line 24 · error TS2345: Argument of type 'OrderId' is not assignable to parameter of type 'UserId'."
const E25 = "line 25 · error TS2345: Argument of type 'string' is not assignable to parameter of type 'UserId'."
const S27 = 'line 27 · s: string'
const RUN = 'run · u_42 string'

const hidden: ColView = { state: 'hidden', label: '' }

export const steps: Step[] = [
  {
    title: 'A string with a tag',
    caption:
      'UserId is an intersection: a string that also has a __brand property equal to \'UserId\'. No real string has that property, so no plain string fits.',
    line: 1,
    gate: 'type UserId',
    cols: { raw: hidden, user: { state: 'focus', label: 'string' }, order: hidden },
    out: [],
  },
  {
    title: 'Same shape, other tag',
    caption:
      'OrderId is built the same way. Only the literal in __brand differs, and that is enough: the checker compares \'UserId\' with \'OrderId\' and they don\'t match.',
    line: 4,
    gate: 'type OrderId',
    cols: { raw: hidden, user: { state: 'type', label: 'string' }, order: { state: 'focus', label: 'string' } },
    out: [],
  },
  {
    title: 'Validate first',
    caption:
      'The constructor is where the real check lives. Only strings that start with u_ get past this line; everything else throws.',
    line: 9,
    gate: 'raw: string',
    cols: { raw: { state: 'focus', label: 'string' }, user: { state: 'type', label: 'string' }, order: { state: 'type', label: 'string' } },
    out: [],
  },
  {
    title: 'as UserId: the one door',
    caption:
      'as tells the checker to treat raw as a UserId. It is the only cast for this brand, and it sits right after the check, so every UserId was validated.',
    line: 10,
    gate: 'raw as UserId',
    cols: { raw: { state: 'focus', label: 'string' }, user: { state: 'focus', label: 'string' }, order: { state: 'type', label: 'string' } },
    out: [R10],
  },
  {
    title: 'Getting a UserId',
    caption: 'Calling the constructor is how you get one. Hover u and the editor shows the string plus the brand.',
    line: 20,
    gate: 'u = toUserId(…)',
    cols: { raw: hidden, user: { state: 'focus', label: 'u' }, order: { state: 'type', label: 'string' } },
    out: [R10, U20],
  },
  {
    title: 'And an OrderId',
    caption: 'o comes from the other constructor. Both are strings at heart, but each carries its own tag.',
    line: 21,
    gate: 'o = toOrderId(…)',
    cols: { raw: hidden, user: { state: 'type', label: 'u' }, order: { state: 'focus', label: 'o' } },
    out: [R10, U20, O21],
  },
  {
    title: 'The right id passes',
    caption: 'loadUser wants a UserId. u is a string whose __brand is \'UserId\', so the call type-checks.',
    line: 23,
    gate: 'loadUser(id: UserId)',
    cols: { raw: hidden, user: { state: 'ok', label: 'u' }, order: { state: 'type', label: 'o' } },
    out: [R10, U20, O21],
  },
  {
    title: 'The wrong id fails',
    caption:
      'o is also a string, but its __brand is \'OrderId\'. The checker finds "OrderId" where it wants "UserId" and rejects the call.',
    line: 24,
    gate: 'loadUser(id: UserId)',
    cols: { raw: hidden, user: { state: 'type', label: 'u' }, order: { state: 'error', label: 'o' } },
    out: [R10, U20, O21, E24],
  },
  {
    title: 'So does a raw string',
    caption: 'Even the right text fails: a string literal has no __brand at all. The only way in is through toUserId.',
    line: 25,
    gate: 'loadUser(id: UserId)',
    cols: { raw: { state: 'error', label: "'u_42'" }, user: { state: 'type', label: 'u' }, order: { state: 'type', label: 'o' } },
    out: [R10, U20, O21, E24, E25],
  },
  {
    title: 'Still a string',
    caption:
      'The other direction is free. A UserId goes anywhere a string is wanted, and every string method works on it.',
    line: 27,
    gate: 's: string',
    cols: { raw: hidden, user: { state: 'ok', label: 'u' }, order: { state: 'type', label: 'o' } },
    out: [R10, U20, O21, E24, E25, S27],
  },
  {
    title: 'Zero runtime cost',
    caption:
      'Types are erased before the code runs. toUserId compiles to return raw; and u is the plain string \'u_42\'. The brand never existed at runtime.',
    line: 28,
    gate: 'runtime',
    cols: {
      raw: hidden,
      user: { state: 'runtime', label: "'u_42'" },
      order: { state: 'runtime', label: "'o_7'" },
    },
    out: [R10, U20, O21, E24, E25, S27, RUN],
  },
]
