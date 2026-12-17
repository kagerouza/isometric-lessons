/** Quiz code and answers: language-neutral, verified with scripts/check-ts.mjs (TypeScript 6.0, strict). */
export const quizzes = [
  {
    code: `type A = Exclude<'a' | 'b' | 1 | 2, string>;
type B = Extract<'a' | 'b' | 1 | 2, string>;
// what are A and B?`,
    answer: 'A = 1 | 2 · B = "a" | "b"',
  },
  {
    code: `type MyRequired<T> = { [K in keyof T]-?: T[K] };

type R = MyRequired<{ a?: number; b: string }>;
// what is R?`,
    answer: 'R = { a: number; b: string; }',
  },
  {
    code: `type Shape =
  | { kind: 'circle'; r: number }
  | { kind: 'square'; side: number };

type NoKind = Omit<Shape, 'kind'>;
// what is NoKind?`,
    answer: 'NoKind = {}',
  },
]
