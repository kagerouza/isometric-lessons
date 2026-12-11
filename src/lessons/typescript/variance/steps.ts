import type { BaseStep } from '../../../components/LessonPlayer'

// Verified with scripts/check-ts.mjs (TypeScript 5.8, strict). The panel shows what tsc reports
// (types from ^? queries, errors) and, prefixed run ·, what the JavaScript does when run.
export const code = `interface Animal { name: string }
interface Dog extends Animal { bark(): void }
interface Cat extends Animal { meow(): void }

const dogs: Dog[] = [{ name: 'Rex', bark() {} }];
const animals: Animal[] = dogs;
const cat: Cat = { name: 'Tom', meow() {} };
animals.push(cat);
dogs[1].bark();

type Handler<T> = (x: T) => void;
const onAnimal: Handler<Animal> = (a) => {};
const onDog: Handler<Dog> = (d) => d.bark();

const h1: Handler<Dog> = onAnimal;
const h2: Handler<Animal> = onDog;

interface Groomer { treat(a: Animal): void }
const g: Groomer = { treat: (d: Dog) => d.bark() };

interface Box<out T> { get: () => T }
interface Sink<in T> { put: (x: T) => void }
declare const dogBox: Box<Dog>;
declare const animalSink: Sink<Animal>;
const ab: Box<Animal> = dogBox;
const ds: Sink<Dog> = animalSink;
interface Bad<out T> { put: (x: T) => void }`

/** One column of the scene: the Animal version of a type (back) and the Dog version (front). */
export type Col = 'arr' | 'fn' | 'meth' | 'ann'

/** idle: not in focus · type: declared, in play · focus: being checked now · ok: assignable · error: rejected */
export type Tone = 'idle' | 'type' | 'focus' | 'ok' | 'error'

export interface Pair {
  sup: string
  sub: string
  supTone: Tone
  subTone: Tone
}

/** up: the Dog version is assigned to the Animal version · down: the Animal version to the Dog version. */
export interface Arrow {
  col: Col
  dir: 'up' | 'down'
  ok: boolean
}

export interface Step extends BaseStep {
  cols: Partial<Record<Col, Pair>>
  arrows: Arrow[]
  /** Where the Cat object sits: nowhere, on the array seen as Animal[], or on the same array seen as Dog[]. */
  cat: 'none' | 'animals' | 'dogs'
}

const V6 = 'line 6 · animals: Animal[]'
const RUN = 'run · TypeError: dogs[1].bark is not a function'
const V15 = 'line 15 · h1: (x: Dog) => void'
const E16 =
  "line 16 · error TS2322: Type 'Handler<Dog>' is not assignable to type 'Handler<Animal>'. Property 'bark' is missing in type 'Animal' but required in type 'Dog'."
const V19 = 'line 19 · g: Groomer'
const V25 = 'line 25 · ab: Box<Animal>'
const V26 = 'line 26 · ds: Sink<Dog>'
const E27 = "line 27 · error TS2636: Type 'Bad<sub-T>' is not assignable to type 'Bad<super-T>' as implied by variance annotation."

const pair = (sup: string, sub: string, supTone: Tone, subTone: Tone = supTone): Pair => ({ sup, sub, supTone, subTone })
const ARR = pair('Animal[]', 'Dog[]', 'idle')
const FN = pair('fn(Animal)', 'fn(Dog)', 'idle')
const METH = pair('treat(Animal)', 'treat(Dog)', 'idle')
const ARR_UP: Arrow = { col: 'arr', dir: 'up', ok: true }
const FN_DOWN: Arrow = { col: 'fn', dir: 'down', ok: true }
const FN_UP: Arrow = { col: 'fn', dir: 'up', ok: false }
const METH_BOTH: Arrow[] = [
  { col: 'meth', dir: 'up', ok: true },
  { col: 'meth', dir: 'down', ok: true },
]

export const steps: Step[] = [
  {
    title: 'Dog is a subtype of Animal',
    caption:
      'Every Dog has a name, so a Dog fits wherever an Animal is expected. In the scene the supertype sits behind, the subtype in front, and the arrow shows which way assignment works.',
    line: 2,
    cols: { arr: pair('Animal', 'Dog', 'type', 'focus') },
    arrows: [ARR_UP],
    cat: 'none',
    out: [],
  },
  {
    title: 'Dog[] fits Animal[]',
    caption:
      'Arrays keep the direction of their element: Dog → Animal, so Dog[] → Animal[]. That is covariance. tsc accepts the assignment without a word.',
    line: 6,
    cols: { arr: pair('Animal[]', 'Dog[]', 'type', 'focus') },
    arrows: [ARR_UP],
    cat: 'none',
    out: [V6],
  },
  {
    title: 'Push a Cat through it',
    caption:
      'animals and dogs are the same array. A Cat is an Animal, so animals.push(cat) type-checks. tsc still reports nothing.',
    line: 8,
    cols: { arr: pair('Animal[]', 'Dog[]', 'focus', 'type') },
    arrows: [ARR_UP],
    cat: 'animals',
    out: [V6],
  },
  {
    title: 'The hole shows at runtime',
    caption:
      'dogs[1] is typed Dog but holds the Cat. Calling bark() throws. Array covariance is a deliberate unsoundness: TypeScript trades this case for convenience.',
    line: 9,
    cols: { arr: pair('Animal[]', 'Dog[]', 'type', 'error') },
    arrows: [ARR_UP],
    cat: 'dogs',
    out: [V6, RUN],
  },
  {
    title: 'A function type',
    caption:
      'Handler<T> takes a T. Now compare a handler for any Animal with a handler that only knows Dogs. Which one can stand in for the other?',
    line: 11,
    cols: { arr: ARR, fn: pair('fn(Animal)', 'fn(Dog)', 'type') },
    arrows: [ARR_UP],
    cat: 'none',
    out: [V6, RUN],
  },
  {
    title: 'Animal handler where Dog expected',
    caption:
      'Code holding a Handler<Dog> will only ever pass Dogs. onAnimal handles any Animal, Dogs included, so it is safe. The arrow points down: parameters flip the direction.',
    line: 15,
    cols: { arr: ARR, fn: pair('fn(Animal)', 'fn(Dog)', 'focus', 'ok') },
    arrows: [ARR_UP, FN_DOWN],
    cat: 'none',
    out: [V6, RUN, V15],
  },
  {
    title: 'The reverse is an error',
    caption:
      'A Handler<Animal> may be given a Cat, and onDog would call bark() on it. Under strictFunctionTypes (part of strict) tsc rejects this. Function parameters are contravariant.',
    line: 16,
    cols: { arr: ARR, fn: pair('fn(Animal)', 'fn(Dog)', 'error', 'focus') },
    arrows: [ARR_UP, FN_DOWN, FN_UP],
    cat: 'none',
    out: [V6, RUN, V15, E16],
  },
  {
    title: 'Methods are bivariant',
    caption:
      'treat is declared with method syntax. Method parameters are exempt from strictFunctionTypes, so a Dog-only treat is accepted where Animal was promised. Both directions pass.',
    line: 19,
    cols: { arr: ARR, fn: FN, meth: pair('treat(Animal)', 'treat(Dog)', 'ok', 'focus') },
    arrows: [ARR_UP, FN_DOWN, FN_UP, ...METH_BOTH],
    cat: 'none',
    out: [V6, RUN, V15, E16, V19],
  },
  {
    title: 'out T: Box only produces',
    caption:
      'Box hands out a T and never takes one. The out annotation says so: Box is covariant in T. tsc would infer this anyway; the annotation documents it and is checked.',
    line: 21,
    cols: { arr: ARR, fn: FN, meth: METH, ann: pair('Box<Animal>', 'Box<Dog>', 'type') },
    arrows: [ARR_UP, FN_DOWN, FN_UP, ...METH_BOTH],
    cat: 'none',
    out: [V6, RUN, V15, E16, V19],
  },
  {
    title: 'Box<Dog> fits Box<Animal>',
    caption: 'Something that produces Dogs produces Animals. Same direction as the arrays: the arrow points up.',
    line: 25,
    cols: { arr: ARR, fn: FN, meth: METH, ann: pair('Box<Animal>', 'Box<Dog>', 'ok', 'focus') },
    arrows: [ARR_UP, FN_DOWN, FN_UP, ...METH_BOTH, { col: 'ann', dir: 'up', ok: true }],
    cat: 'none',
    out: [V6, RUN, V15, E16, V19, V25],
  },
  {
    title: 'in T: Sink flips',
    caption:
      'Sink only takes a T, through a function property. in marks it contravariant: something that accepts any Animal can accept Dogs, so Sink<Animal> fits Sink<Dog>.',
    line: 26,
    cols: { arr: ARR, fn: FN, meth: METH, ann: pair('Sink<Animal>', 'Sink<Dog>', 'focus', 'ok') },
    arrows: [ARR_UP, FN_DOWN, FN_UP, ...METH_BOTH, { col: 'ann', dir: 'down', ok: true }],
    cat: 'none',
    out: [V6, RUN, V15, E16, V19, V25, V26],
  },
  {
    title: 'A wrong annotation',
    caption:
      'Bad says out, but T only appears as a parameter. tsc checks the claim against the shape and reports TS2636. Write put as a method instead and the error vanishes: methods are bivariant.',
    line: 27,
    cols: { arr: ARR, fn: FN, meth: METH, ann: pair('Bad<Animal>', 'Bad<Dog>', 'error') },
    arrows: [ARR_UP, FN_DOWN, FN_UP, ...METH_BOTH, { col: 'ann', dir: 'up', ok: false }],
    cat: 'none',
    out: [V6, RUN, V15, E16, V19, V25, V26, E27],
  },
]
