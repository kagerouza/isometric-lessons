import type { BaseStep } from '../../components/LessonPlayer'

/** sameShape(a, b) stands for V8's %HaveSameMap(a, b) (needs node --allow-natives-syntax). */
export const code = `function point(x, y) {
  const p = {};
  p.x = x;
  p.y = y;
  return p;
}
const a = point(1, 2);
const b = point(3, 4);
const c = {};
c.y = 4;
c.x = 3;
const d = point(5, 6);
d.z = 7;
console.log(sameShape(a, b));
console.log(sameShape(a, c));
console.log(sameShape(a, d));

const getX = (o) => o.x;
for (const o of [a, b, c, d]) getX(o);`

/** Shapes (V8 calls them maps), in the order they are created. */
export type ShapeId = 'M0' | 'M1' | 'M2' | 'M3' | 'M4' | 'M5'
export type ObjId = 'a' | 'b' | 'c' | 'd'

export interface Step extends BaseStep {
  /** Shapes that exist so far. */
  shapes: ShapeId[]
  /** A shape created by this step. */
  fresh?: ShapeId
  /** Objects that exist, and the shape each points at. `name` is what the object is called right now. */
  objs: { id: ObjId; name: string; shape: ShapeId }[]
  /** The object this step acts on (its shape pointer is drawn). */
  focus?: ObjId
  /** The inline cache at `o.x` inside getX. */
  ic?: { state: 'uninitialised' | 'monomorphic' | 'polymorphic'; cached: ShapeId[]; hit?: ShapeId; miss?: boolean }
}

const allShapes: ShapeId[] = ['M0', 'M1', 'M2', 'M3', 'M4', 'M5']
const objsFinal: Step['objs'] = [
  { id: 'a', name: 'a', shape: 'M2' },
  { id: 'b', name: 'b', shape: 'M2' },
  { id: 'c', name: 'c', shape: 'M4' },
  { id: 'd', name: 'd', shape: 'M5' },
]
const out3 = ['true', 'false', 'false']

export const steps: Step[] = [
  {
    title: 'An empty object gets a shape',
    caption:
      'Engine detail (V8), not the language spec: every object points at a hidden shape, which V8 calls a map. {} starts with the empty shape M0.',
    line: 2,
    shapes: ['M0'],
    fresh: 'M0',
    objs: [{ id: 'a', name: 'p', shape: 'M0' }],
    focus: 'a',
    out: [],
  },
  {
    title: 'Adding x is a transition',
    caption:
      'p.x = x makes a new shape M1: "x is in slot 0". The shape records where a property lives, not its value. M0 remembers the transition "+x leads to M1".',
    line: 3,
    shapes: ['M0', 'M1'],
    fresh: 'M1',
    objs: [{ id: 'a', name: 'p', shape: 'M1' }],
    focus: 'a',
    out: [],
  },
  {
    title: 'Adding y: one more step down',
    caption: 'p.y = y follows the same pattern: M2 says "x in slot 0, y in slot 1". The returned object becomes a.',
    line: 4,
    shapes: ['M0', 'M1', 'M2'],
    fresh: 'M2',
    objs: [{ id: 'a', name: 'a', shape: 'M2' }],
    focus: 'a',
    out: [],
  },
  {
    title: 'b reuses the chain',
    caption:
      'point(3, 4) adds x then y again. The transitions M0 → M1 → M2 already exist, so b ends up on M2 too. No new shapes.',
    line: 8,
    shapes: ['M0', 'M1', 'M2'],
    objs: [
      { id: 'a', name: 'a', shape: 'M2' },
      { id: 'b', name: 'b', shape: 'M2' },
    ],
    focus: 'b',
    out: [],
  },
  {
    title: 'c adds y first',
    caption:
      'Same two properties, other order. M0 has no "+y" transition yet, so V8 makes M3 {y}, then M4 {y,x}. In M4, x lives in slot 1, not slot 0.',
    line: 11,
    shapes: ['M0', 'M1', 'M2', 'M3', 'M4'],
    fresh: 'M4',
    objs: [
      { id: 'a', name: 'a', shape: 'M2' },
      { id: 'b', name: 'b', shape: 'M2' },
      { id: 'c', name: 'c', shape: 'M4' },
    ],
    focus: 'c',
    out: [],
  },
  {
    title: 'd gets a late z',
    caption: 'd starts on M2 like a and b. Adding z afterwards moves it to a new shape, M5 {x,y,z}.',
    line: 13,
    shapes: allShapes,
    fresh: 'M5',
    objs: objsFinal,
    focus: 'd',
    out: [],
  },
  {
    title: 'a and b share a shape',
    caption: 'sameShape stands in for V8\'s %HaveSameMap. a and b were built the same way, so they point at the same map.',
    line: 14,
    shapes: allShapes,
    objs: objsFinal,
    focus: 'b',
    out: ['true'],
  },
  {
    title: 'c and d do not',
    caption:
      'Equal keys are not enough: c has its keys in another order, and d has one extra. To the language they are all ordinary objects. To V8 they are three shapes.',
    line: 16,
    shapes: allShapes,
    objs: objsFinal,
    focus: 'c',
    out: out3,
  },
  {
    title: 'An inline cache at o.x',
    caption:
      'Each property access site gets a small cache. (V8 creates it after a function has run a few times; the scene shows it from the first call.) The cache at o.x has seen no shapes yet.',
    line: 18,
    shapes: allShapes,
    objs: objsFinal,
    ic: { state: 'uninitialised', cached: [] },
    out: out3,
  },
  {
    title: 'getX(a): monomorphic',
    caption:
      'The first lookup is slow: find x in M2, then remember "M2 → slot 0". The site has seen one shape, so it is monomorphic.',
    line: 19,
    shapes: allShapes,
    objs: objsFinal,
    focus: 'a',
    ic: { state: 'monomorphic', cached: ['M2'], miss: true },
    out: out3,
  },
  {
    title: 'getX(b): a hit',
    caption: "b's shape is M2, which the cache already knows. One comparison, then a load from slot 0. This is the fast path.",
    line: 19,
    shapes: allShapes,
    objs: objsFinal,
    focus: 'b',
    ic: { state: 'monomorphic', cached: ['M2'], hit: 'M2' },
    out: out3,
  },
  {
    title: 'getX(c): polymorphic',
    caption:
      'M4 is a miss. The cache now holds two entries, "M2 → slot 0" and "M4 → slot 1", and must check shapes one by one. Still fast, a bit slower.',
    line: 19,
    shapes: allShapes,
    objs: objsFinal,
    focus: 'c',
    ic: { state: 'polymorphic', cached: ['M2', 'M4'], miss: true },
    out: out3,
  },
  {
    title: 'getX(d): a third shape',
    caption: 'd adds M5. Same x slot as M2, but a different shape, so it is another entry. The site is still polymorphic.',
    line: 19,
    shapes: allShapes,
    objs: objsFinal,
    focus: 'd',
    ic: { state: 'polymorphic', cached: ['M2', 'M4', 'M5'], miss: true },
    out: out3,
  },
  {
    title: 'Done',
    caption:
      'In V8 (Node 26.15), a fifth shape at this site turns it megamorphic: it stops listing shapes and falls back to a slower shared lookup. Build objects the same way to stay monomorphic.',
    shapes: allShapes,
    objs: objsFinal,
    ic: { state: 'polymorphic', cached: ['M2', 'M4', 'M5'] },
    out: out3,
  },
]
