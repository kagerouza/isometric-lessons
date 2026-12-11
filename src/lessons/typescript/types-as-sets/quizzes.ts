/** Quiz code and answers: language-neutral, verified with scripts/check-ts.mjs (TypeScript 5.8, strict). */
export const quizzes = [
  {
    code: `type T = 'x' | string;
let t!: T;  // what does tsc say t is?

type K = { k: 'a' } & { k: 'b' };
let k!: K;  // and k?`,
    answer: 'line 2 · t: string · line 5 · k: never',
  },
  {
    code: `type A = { a: number };
type B = { b: string };

const x: A | B = { a: 1 };
const y: A & B = { a: 1 };`,
    answer:
      "only line 5: error TS2322: Type '{ a: number; }' is not assignable to type 'A & B'. Property 'b' is missing in type '{ a: number; }' but required in type 'B'.",
  },
  {
    code: `function fail(msg: string): never {
  throw new Error(msg);
}

const n: number = fail('boom');
const u: unknown = 5;
const m: number = u;`,
    answer: "only line 7: error TS2322: Type 'unknown' is not assignable to type 'number'.",
  },
]
