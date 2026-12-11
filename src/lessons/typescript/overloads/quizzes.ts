/** Quiz code and answers: language-neutral, verified with scripts/check-ts.mjs (TypeScript 5.8, strict). */
export const quizzes = [
  {
    code: `function g(x: string): string;
function g(x: number): number;
function g(x: string) {
  return x;
}
// does this compile?`,
    answer: 'line 2 · error TS2394: This overload signature is not compatible with its implementation signature.',
  },
  {
    code: `function parse(x: string): number;
function parse(x: number): string;
function parse(x: string | number) {
  return typeof x === 'string'
    ? Number(x)
    : String(x);
}
declare const r: ReturnType<typeof parse>;
// what type is r?`,
    answer: 'line 8 · r: string',
  },
  {
    code: `function make(n: number): number[];
function make(s: string, n: number): string[];
function make(a: unknown, b?: unknown): unknown[] {
  return [a, b];
}
make('x');
// what does tsc report?`,
    answer: "line 6 · error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.",
  },
]
