import type { BaseStep } from '../../../components/LessonPlayer'

// Verified with scripts/check-ts.mjs (TypeScript 6.0, strict). The panel shows what tsc reports:
// the type of a variable at a line (from a ^? query) and the compiler errors.
export const code = `interface Point { x: number; y: number }
interface Vec { x: number; y: number }

const p: Point = { x: 1, y: 2 };
const v: Vec = p;

const p3 = { x: 1, y: 2, z: 3 };
const fromVar: Point = p3;
const fresh: Point = { x: 1, y: 2, z: 3 };

interface Label { text: string; color?: string }
const l1: Label = { text: 'hi' };
const l2: Label = { text: 'hi', color: 'red' };
const l3: Label = { text: 'hi', colour: 'red' };

type Pair = (a: number, b: number) => void;
const one: Pair = (a) => console.log(a);
function three(a: number, b: number, c: number) {}
const h: Pair = three;`

/** A requirement of the target type: in = required, ok = met, skip = optional/unused, error = unmet. */
export type SlotState = 'in' | 'ok' | 'skip' | 'error'
/** A property (or parameter) of the source: focus = being read, ok = matches, extra = ignored, error = rejected. */
export type PropState = 'focus' | 'ok' | 'extra' | 'error'

export interface Slot {
  label: string
  state: SlotState
}
export interface Prop {
  label: string
  state: PropState
}

export interface Step extends BaseStep {
  /** What is being compared, printed on the plate behind the rows. */
  header: string
  /** Back row: what the target type asks for. Column k lines up with props[k]. */
  slots: (Slot | null)[]
  /** Front row: what the source value (or function) has. */
  props: (Prop | null)[]
}

const s = (label: string, state: SlotState): Slot => ({ label, state })
const p = (label: string, state: PropState): Prop => ({ label, state })

const Q7 = 'line 7 · p3: { x: number; y: number; z: number; }'
const E9 =
  "line 9 · error TS2353: Object literal may only specify known properties, and 'z' does not exist in type 'Point'."
const E14 =
  "line 14 · error TS2561: Object literal may only specify known properties, but 'colour' does not exist in type 'Label'. Did you mean to write 'color'?"
const Q17 = 'line 17 · a: number'
const E19 =
  "line 19 · error TS2322: Type '(a: number, b: number, c: number) => void' is not assignable to type 'Pair'. Target signature provides too few arguments. Expected 3 or more, but got 2."

const XY_IN = [s('x: number', 'in'), s('y: number', 'in'), null]
const XY_OK = [s('x: number', 'ok'), s('y: number', 'ok'), null]

export const steps: Step[] = [
  {
    title: 'Point is a shape',
    caption: 'An interface lists what a value must have: a number x and a number y. That list is the whole type; the name is just a label for it.',
    line: 1,
    header: 'Point',
    slots: XY_IN,
    props: [null, null, null],
    out: [],
  },
  {
    title: 'Vec: same shape, new name',
    caption: 'Vec asks for exactly the same two properties. Nothing links it to Point, and nothing needs to.',
    line: 2,
    header: 'Vec',
    slots: XY_IN,
    props: [null, null, null],
    out: [],
  },
  {
    title: 'p fills Point',
    caption: 'The literal has x and y, both numbers. Each requirement is met, so p is a Point.',
    line: 4,
    header: '{ x, y } → Point',
    slots: XY_OK,
    props: [p('x: 1', 'ok'), p('y: 2', 'ok'), null],
    out: [],
  },
  {
    title: 'A Point is a Vec',
    caption:
      'TypeScript never asks whether p was declared as a Vec. It checks the shape: x and y are there, so the assignment compiles. This is structural typing.',
    line: 5,
    header: 'p → Vec',
    slots: XY_OK,
    props: [p('x: 1', 'ok'), p('y: 2', 'ok'), null],
    out: [],
  },
  {
    title: 'p3 has one more',
    caption: 'No annotation here, so p3 gets the shape of its literal: x, y and z.',
    line: 7,
    header: 'p3',
    slots: [null, null, null],
    props: [p('x: 1', 'focus'), p('y: 2', 'focus'), p('z: 3', 'focus')],
    out: [Q7],
  },
  {
    title: 'Extra is fine from a variable',
    caption:
      'Point needs x and y; p3 has them. z is ignored: a value with more properties is still in the set of things that have x and y.',
    line: 8,
    header: 'p3 → Point',
    slots: XY_OK,
    props: [p('x: 1', 'ok'), p('y: 2', 'ok'), p('z: 3', 'extra')],
    out: [Q7],
  },
  {
    title: 'But not from a fresh literal',
    caption:
      'Same properties, written inline. A fresh object literal gets the excess property check: z can never be read through the type Point, so it is probably a mistake.',
    line: 9,
    header: '{ x, y, z } → Point',
    slots: XY_OK,
    props: [p('x: 1', 'ok'), p('y: 2', 'ok'), p('z: 3', 'error')],
    out: [Q7, E9],
  },
  {
    title: 'Optional properties',
    caption: 'color? may be missing. If it is present, it must be a string.',
    line: 11,
    header: 'Label',
    slots: [s('text: string', 'in'), s('color?', 'in'), null],
    props: [null, null, null],
    out: [Q7, E9],
  },
  {
    title: 'Leaving it out',
    caption: 'text is required and present. color is optional and absent, which is allowed.',
    line: 12,
    header: '{ text } → Label',
    slots: [s('text: string', 'ok'), s('color?', 'skip'), null],
    props: [p("text: 'hi'", 'ok'), null, null],
    out: [Q7, E9],
  },
  {
    title: 'Filling it in',
    caption: "color: 'red' is a string, so the optional slot is filled too.",
    line: 13,
    header: '{text,color} → Label',
    slots: [s('text: string', 'ok'), s('color?', 'ok'), null],
    props: [p("text: 'hi'", 'ok'), p("color: 'red'", 'ok'), null],
    out: [Q7, E9],
  },
  {
    title: 'The check that catches typos',
    caption:
      'colour is not color. Structurally the object is still a Label: color is optional. Only the excess property check stops it, and tsc even suggests the fix.',
    line: 14,
    header: '{text,colour} → Label',
    slots: [s('text: string', 'ok'), s('color?', 'skip'), null],
    props: [p("text: 'hi'", 'ok'), p("colour: 'red'", 'error'), null],
    out: [Q7, E9, E14],
  },
  {
    title: 'Functions have shapes too',
    caption: 'For a function type, the slots are the arguments a caller will pass: two numbers.',
    line: 16,
    header: 'Pair',
    slots: [s('a: number', 'in'), s('b: number', 'in'), null],
    props: [null, null, null],
    out: [Q7, E9, E14],
  },
  {
    title: 'Fewer parameters fit',
    caption:
      'This function reads only a. Callers still pass two numbers; the second is simply ignored, which JavaScript always allows. a is typed number from context.',
    line: 17,
    header: '(a) → Pair',
    slots: [s('a: number', 'ok'), s('b: number', 'skip'), null],
    props: [p('a', 'ok'), null, null],
    out: [Q7, E9, E14, Q17],
  },
  {
    title: 'More parameters do not',
    caption:
      'three needs a c, but a caller holding a Pair only ever passes two arguments. c would be undefined, so the assignment is rejected.',
    line: 19,
    header: 'three → Pair',
    slots: [s('a: number', 'ok'), s('b: number', 'ok'), null],
    props: [p('a: number', 'ok'), p('b: number', 'ok'), p('c: number', 'error')],
    out: [Q7, E9, E14, Q17, E19],
  },
]
