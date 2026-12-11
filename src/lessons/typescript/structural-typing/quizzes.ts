/** Quiz code and answers: language-neutral, verified with scripts/check-ts.mjs (TypeScript 5.8, strict). */
export const quizzes = [
  {
    code: `class Cat { name = 'Tom'; }
class Dog { name = 'Rex'; }

const d: Dog = new Cat();
const e: Dog = { name: 'Rex', age: 3 };`,
    answer: "only line 5: error TS2353: Object literal may only specify known properties, and 'age' does not exist in type 'Dog'.",
  },
  {
    code: `interface Opts { verbose?: boolean }
function run(o: Opts) {}

run({ verbos: true });
const o = { verbos: true };
run(o);`,
    answer:
      "line 4 · error TS2561: Object literal may only specify known properties, but 'verbos' does not exist in type 'Opts'. Did you mean to write 'verbose'? · line 6 · error TS2559: Type '{ verbos: boolean; }' has no properties in common with type 'Opts'.",
  },
  {
    code: `type Cb = (n: number) => void;

const a: Cb = () => {};
const b: Cb = (n: number, i: number) => {};
const c: Cb = (n: string) => {};`,
    answer:
      "line 4 · error TS2322: Type '(n: number, i: number) => void' is not assignable to type 'Cb'. Target signature provides too few arguments. Expected 2 or more, but got 1. · line 5 · error TS2322: Type '(n: string) => void' is not assignable to type 'Cb'. Types of parameters 'n' and 'n' are incompatible.",
  },
]
