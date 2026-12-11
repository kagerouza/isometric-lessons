import type { BaseStep } from '../../../components/LessonPlayer'

// Verified with scripts/check-ts.mjs (TypeScript 5.8, strict). The panel shows what tsc reports:
// the type at a line (from a ^? query) and the compiler errors.
export const code = `type Shape =
  | { kind: 'circle'; r: number }
  | { kind: 'square'; side: number }
  | { kind: 'tri'; base: number; h: number }; // new

function area(s: Shape): number {
  switch (s.kind) {
    case 'circle':
      return Math.PI * s.r ** 2;
    case 'square':
      return s.side ** 2;
    default:
      const _x: never = s;
      return _x;
  }
}

function radius(s: Shape) {
  return s.r;
}`

export type Variant = 'circle' | 'square' | 'tri'

/**
 * in: part of s's type here · focus: picked by the current case · out: excluded on this path
 * done: handled by a return above · error: reaches a line it is not allowed on
 */
export type VariantState = 'in' | 'focus' | 'out' | 'done' | 'error'

export interface Step extends BaseStep {
  variants: Record<Variant, VariantState>
  /** What s is at this line, printed on the plate behind the variants. */
  plate: string
}

const v = (circle: VariantState, square: VariantState, tri: VariantState) => ({ circle, square, tri })

const Q7 = 'line 7 · kind: "circle" | "square" | "tri"'
const Q9 = 'line 9 · s: { kind: "circle"; r: number; }'
const Q11 = 'line 11 · s: { kind: "square"; side: number; }'
const E13 =
  `line 13 · error TS2322: Type '{ kind: "tri"; base: number; h: number; }' is not assignable to type 'never'.`
const Q13 = 'line 13 · s: { kind: "tri"; base: number; h: number; }'
const E19 =
  `line 19 · error TS2339: Property 'r' does not exist on type 'Shape'. Property 'r' does not exist on type '{ kind: "square"; side: number; }'.`

export const steps: Step[] = [
  {
    title: 'A union of object types',
    caption: 'Shape is one of three object shapes. Each variant carries its own data: a radius, a side, or a base and height.',
    line: 1,
    variants: v('in', 'in', 'in'),
    plate: 'Shape: 3 variants',
    out: [],
  },
  {
    title: 'kind is the discriminant',
    caption:
      "Every variant has a kind property, and each holds a different literal type. Read kind and you know exactly which variant you have. That's what makes the union discriminated.",
    line: 2,
    variants: v('focus', 'focus', 'focus'),
    plate: 'kind: the tag',
    out: [],
  },
  {
    title: 'A variant added later',
    caption: 'Imagine tri was added last week, after area was written. Watch what the compiler does with it.',
    line: 4,
    variants: v('in', 'in', 'focus'),
    plate: "new: kind 'tri'",
    out: [],
  },
  {
    title: 's could be any variant',
    caption: 'On entry, s is the whole union. Only kind is safe to read: it is the one property every variant has.',
    line: 6,
    variants: v('in', 'in', 'in'),
    plate: 's: Shape',
    out: [],
  },
  {
    title: 'Switch on the tag',
    caption: 's.kind is the union of the three tag literals. Each case compares it with one of them.',
    line: 7,
    variants: v('in', 'in', 'in'),
    plate: 's.kind: 3 literals',
    out: [Q7],
  },
  {
    title: "case 'circle'",
    caption: "Only one variant has kind 'circle'. Inside this case, s narrows to that variant alone.",
    line: 8,
    variants: v('focus', 'out', 'out'),
    plate: 's: circle variant',
    out: [Q7],
  },
  {
    title: 's.r is allowed',
    caption: 'r exists on the circle variant, so reading it type-checks. Outside this case it would not.',
    line: 9,
    variants: v('focus', 'out', 'out'),
    plate: 's: circle variant',
    out: [Q7, Q9],
  },
  {
    title: "case 'square'",
    caption: 'The circle case returned, so circle cannot fall through to here. Of what is left, only square matches.',
    line: 10,
    variants: v('done', 'focus', 'out'),
    plate: 's: square variant',
    out: [Q7, Q9],
  },
  {
    title: 's.side is allowed',
    caption: 'Same story: in this case s is the square variant, so side is there.',
    line: 11,
    variants: v('done', 'focus', 'out'),
    plate: 's: square variant',
    out: [Q7, Q9, Q11],
  },
  {
    title: 'What reaches default',
    caption: 'Everything not handled above. Circle and square both returned, so s here is whatever variant nobody wrote a case for.',
    line: 12,
    variants: v('done', 'done', 'in'),
    plate: 's: tri variant',
    out: [Q7, Q9, Q11],
  },
  {
    title: 'never catches it',
    caption:
      'never is the empty type: only a value that cannot exist fits. If every variant were handled, s would be never here. tri is left, so the assignment fails.',
    line: 13,
    variants: v('done', 'done', 'error'),
    plate: 's: tri ≠ never',
    out: [Q7, Q9, Q11, E13, Q13],
  },
  {
    title: 'The error is the to-do list',
    caption:
      "The message names the exact variant you forgot. Add case 'tri' and s in default shrinks to never again. Without the line, area would quietly return undefined for triangles.",
    line: 4,
    variants: v('done', 'done', 'focus'),
    plate: "add case 'tri'",
    out: [Q7, Q9, Q11, E13, Q13],
  },
  {
    title: 'No check, no narrowing',
    caption: 'Here s is the whole union and nothing narrows it.',
    line: 18,
    variants: v('in', 'in', 'in'),
    plate: 's: Shape',
    out: [Q7, Q9, Q11, E13, Q13],
  },
  {
    title: 'r is not on every variant',
    caption: 'A property read must work for every member left. Only circle has r, so tsc rejects it and names the first variant that lacks it.',
    line: 19,
    variants: v('in', 'error', 'error'),
    plate: 's: Shape',
    out: [Q7, Q9, Q11, E13, Q13, E19],
  },
]
