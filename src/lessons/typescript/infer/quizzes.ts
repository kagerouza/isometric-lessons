/** Quiz code and answers: language-neutral, verified with scripts/check-ts.mjs (TypeScript 6.0, strict). */
export const quizzes = [
  {
    code: `type First<T> =
  T extends [infer H, ...unknown[]] ? H : 'none';

type R1 = First<[string, number]>;
type R2 = First<string[]>;`,
    answer: `line 4 · First<[string, number]>: string · line 5 · First<string[]>: "none"`,
  },
  {
    code: `type Both<T> =
  T extends { a: infer U; b: infer U } ? U : never;

type R = Both<{ a: string; b: number }>;`,
    answer: 'line 4 · Both<{ a: string; b: number }>: string | number',
  },
  {
    code: `type Once<T> = T extends Promise<infer V> ? V : T;

type R1 = Once<Promise<Promise<number>>>;
type R2 = Awaited<Promise<Promise<number>>>;`,
    answer: 'line 3 · Once<Promise<Promise<number>>>: Promise<number> · line 4 · Awaited<Promise<Promise<number>>>: number',
  },
]
