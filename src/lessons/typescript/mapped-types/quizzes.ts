/** Quiz code and answers: language-neutral, verified with scripts/check-ts.mjs (TypeScript 5.8, strict). */
export const quizzes = [
  {
    code: `type Boxed<T> = { [K in keyof T]: [T[K]] };

type R = Boxed<[string, number]>;   // what is R?`,
    answer: 'line 3 · Boxed<[string, number]>: [[string], [number]]',
  },
  {
    code: `interface Point {
  x: number;
  label: string;
  move(dx: number): void;
}

type Data<T> = {
  [K in keyof T as T[K] extends Function ? never : K]:
    T[K];
};
type R = Data<Point>;`,
    answer: 'line 11 · Data<Point>: { x: number; label: string; }',
  },
  {
    code: `interface Opts {
  readonly port?: number | undefined;
}

type Strict<T> = { -readonly [K in keyof T]-?: T[K] };
type R = Strict<Opts>;`,
    answer: 'line 6 · Strict<Opts>: { port: number; }',
  },
]
