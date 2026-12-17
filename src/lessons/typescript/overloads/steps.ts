import type { BaseStep } from '../../../components/LessonPlayer'

// Verified with scripts/check-ts.mjs (TypeScript 6.0, strict). The panel shows what tsc reports:
// types from ^? queries and the compiler errors (the long TS2769 message is cut after its first sentence).
export const code = `function parse(x: string): number;
function parse(x: number): string;
function parse(x: string | number) {
  return typeof x === 'string'
    ? Number(x)
    : String(x);
}

const a = parse('42');
const b = parse(42);
declare const v: string | number;
parse(v);

function wrap(x: unknown): unknown;
function wrap(x: string): string;
function wrap(x: unknown) {
  return x;
}
const w = wrap('hi');`

/**
 * idle: not tried · focus: being checked now · type: a callable signature
 * ok: matched, picked · error: did not match · hidden: the implementation, not callable from outside
 */
export type SigState = 'idle' | 'focus' | 'type' | 'ok' | 'error' | 'hidden'

export interface Sig {
  id: string
  label: string
  state: SigState
}

export interface Step extends BaseStep {
  /** Overloads top to bottom, then the implementation signature last. */
  sigs: Sig[]
  /** The call, sitting beside the row it is being checked against. */
  call?: { label: string; row: number; state: SigState }
  /** The declared variable, beside the row that matched. */
  result?: { label: string; row: number; state: SigState }
}

const L9 = 'line 9 · a: number'
const L10 = 'line 10 · b: string'
const E12 = 'line 12 · error TS2769: No overload matches this call.'
const L19 = 'line 19 · w: unknown'

const P1 = { id: 'p1', label: '#1 string → number', state: 'type' } as const
const P2 = { id: 'p2', label: '#2 number → string', state: 'type' } as const
const PI = { id: 'pi', label: 'impl: string|number', state: 'hidden' } as const
const W1 = { id: 'w1', label: '#1 unknown → unknown', state: 'type' } as const
const W2 = { id: 'w2', label: '#2 string → string', state: 'type' } as const
const WI = { id: 'wi', label: 'impl: unknown', state: 'hidden' } as const

export const steps: Step[] = [
  {
    title: 'Overload #1',
    caption: 'A signature with no body is an overload. This one promises: give parse a string, get a number back.',
    line: 1,
    sigs: [{ ...P1, state: 'focus' }],
    out: [],
  },
  {
    title: 'Overload #2',
    caption: 'A second promise for the same name: a number in, a string out. Callers see both, in this order.',
    line: 2,
    sigs: [P1, { ...P2, state: 'focus' }],
    out: [],
  },
  {
    title: 'The implementation',
    caption: 'The last signature has the body. It must handle every overload, but callers never see it: it is not one of the call signatures.',
    line: 3,
    sigs: [P1, P2, { ...PI, state: 'focus' }],
    out: [],
  },
  {
    title: "parse('42') tries #1",
    caption: 'At a call, the checker walks the overloads top to bottom. The first asks for a string, and the argument is one.',
    line: 9,
    sigs: [{ ...P1, state: 'focus' }, P2, PI],
    call: { label: "parse('42')", row: 0, state: 'focus' },
    out: [],
  },
  {
    title: '#1 matches: number',
    caption: 'The first match wins and the search stops. Its return type is the call\'s type, so a is number.',
    line: 9,
    sigs: [{ ...P1, state: 'ok' }, P2, PI],
    call: { label: "parse('42')", row: 0, state: 'ok' },
    result: { label: 'a: number', row: 0, state: 'type' },
    out: [L9],
  },
  {
    title: 'parse(42) fails #1',
    caption: '42 is not a string, so overload #1 is skipped. That is not an error yet: there is another overload to try.',
    line: 10,
    sigs: [{ ...P1, state: 'error' }, P2, PI],
    call: { label: 'parse(42)', row: 0, state: 'focus' },
    out: [L9],
  },
  {
    title: '#2 matches: string',
    caption: 'The second overload takes a number. It matches, so b is string: each argument type gets its own return type.',
    line: 10,
    sigs: [{ ...P1, state: 'error' }, { ...P2, state: 'ok' }, PI],
    call: { label: 'parse(42)', row: 1, state: 'ok' },
    result: { label: 'b: string', row: 1, state: 'type' },
    out: [L9, L10],
  },
  {
    title: 'A union fails #1…',
    caption: 'v may be a number, and #1 needs a string for sure. Skipped.',
    line: 12,
    sigs: [{ ...P1, state: 'error' }, P2, PI],
    call: { label: 'parse(v)', row: 0, state: 'focus' },
    out: [L9, L10],
  },
  {
    title: '…and fails #2',
    caption: 'v may also be a string, and #2 needs a number. Each overload is checked whole; TypeScript does not split the union across them.',
    line: 12,
    sigs: [{ ...P1, state: 'error' }, { ...P2, state: 'error' }, PI],
    call: { label: 'parse(v)', row: 1, state: 'focus' },
    out: [L9, L10],
  },
  {
    title: 'The implementation is not a fallback',
    caption: 'string | number would fit the implementation, but it is hidden from callers. With no overload left: no overload matches this call.',
    line: 12,
    sigs: [{ ...P1, state: 'error' }, { ...P2, state: 'error' }, PI],
    call: { label: 'parse(v)', row: 2, state: 'error' },
    out: [L9, L10, E12],
  },
  {
    title: 'A broad overload first',
    caption: 'wrap lists unknown → unknown first and the narrower string → string second. Both are valid declarations.',
    line: 14,
    sigs: [{ ...W1, state: 'focus' }, W2, WI],
    out: [L9, L10, E12],
  },
  {
    title: '#1 swallows the call',
    caption: "'hi' is assignable to unknown, so #1 matches and the search stops. w is unknown; overload #2 is never reached.",
    line: 19,
    sigs: [{ ...W1, state: 'ok' }, { ...W2, state: 'idle' }, WI],
    call: { label: "wrap('hi')", row: 0, state: 'ok' },
    result: { label: 'w: unknown', row: 0, state: 'type' },
    out: [L9, L10, E12, L19],
  },
  {
    title: 'Narrow first, broad last',
    caption: 'Since the first match wins, order overloads from most specific to most general. Swap #1 and #2 here and w would be string.',
    line: 15,
    sigs: [W1, { ...W2, state: 'focus' }, WI],
    call: { label: "wrap('hi')", row: 0, state: 'ok' },
    result: { label: 'w: unknown', row: 0, state: 'type' },
    out: [L9, L10, E12, L19],
  },
]
