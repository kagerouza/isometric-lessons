/** Quiz code and answers: language-neutral, verified with scripts/check-ts.mjs (TypeScript 6.0, strict). */
export const quizzes = [
  {
    code: `type Flip<T> = T extends true ? false : true;

type R = Flip<boolean>;   // what is R?`,
    answer: 'line 3 · Flip<boolean>: boolean',
  },
  {
    code: `type Is<T> = T extends string ? 'yes' : 'no';
type SN = string | number;

type R1 = Is<SN>;
type R2 = SN extends string ? 'yes' : 'no';`,
    answer: `line 4 · Is<SN>: "yes" | "no" · line 5 · SN extends string ? 'yes' : 'no': "no"`,
  },
  {
    code: `type IsNever<T> = T extends never ? true : false;

type R = IsNever<never>;  // true or false?`,
    answer: 'line 3 · IsNever<never>: never',
  },
]
