/** Quiz code and answers: language-neutral, verified with scripts/check-ts.mjs (TypeScript 6.0, strict). */
export const quizzes = [
  {
    code: `function wrap<T>(value: T) {
  return { value };
}
const w = wrap(42);
// what type is w?`,
    answer: 'line 4 · w: { value: number; }',
  },
  {
    code: `function last<T>(xs: T[]): T | undefined {
  return xs[xs.length - 1];
}
const x = last([]);
// what type is x?`,
    answer: 'line 4 · x: undefined',
  },
  {
    code: `function first<T>(items: T[]): T {
  return items[0];
}
const k = first([1, 'a']);
// what type is k?`,
    answer: 'line 4 · k: string | number',
  },
]
