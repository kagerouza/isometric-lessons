/** Quiz code and answers: language-neutral, verified with scripts/check-ts.mjs (TypeScript 6.0, strict). */
export const quizzes = [
  {
    code: `interface Animal { name: string }
interface Dog extends Animal { bark(): void }

interface M { handle(x: Animal): void }
interface P { handle: (x: Animal) => void }

const fn = (d: Dog) => d.bark();
const m: M = { handle: fn };
const p: P = { handle: fn };`,
    answer: "only line 9: error TS2322: Type '(d: Dog) => void' is not assignable to type '(x: Animal) => void'.",
  },
  {
    code: `interface Animal { name: string }
interface Dog extends Animal { bark(): void }

interface Cell<T> {
  get: () => T;
  set: (x: T) => void;
}
declare const dogCell: Cell<Dog>;
declare const animalCell: Cell<Animal>;

const a: Cell<Animal> = dogCell;
const d: Cell<Dog> = animalCell;`,
    answer: "both: line 11 · error TS2322: Type 'Cell<Dog>' is not assignable to type 'Cell<Animal>'. · line 12 · error TS2322: Type 'Cell<Animal>' is not assignable to type 'Cell<Dog>'.",
  },
  {
    code: `interface Animal { name: string }
interface Dog extends Animal { bark(): void }

type Each<T> = (cb: (x: T) => void) => void;
declare const eachDog: Each<Dog>;
declare const eachAnimal: Each<Animal>;

const x: Each<Animal> = eachDog;
const y: Each<Dog> = eachAnimal;`,
    answer: "only line 9: error TS2322: Type 'Each<Animal>' is not assignable to type 'Each<Dog>'.",
  },
]
