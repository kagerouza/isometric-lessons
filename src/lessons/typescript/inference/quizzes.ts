/** Quiz code and answers: language-neutral, verified with scripts/check-ts.mjs (TypeScript 6.0, strict). */
export const quizzes = [
  {
    code: `window.addEventListener('click', (e) => e.button);
// what type is e?`,
    answer: 'line 1 · e: MouseEvent',
  },
  {
    code: `const req = { method: 'GET' };
// what type is req?`,
    answer: 'line 1 · req: { method: string; }',
  },
  {
    code: `function pin<const T>(x: T): T {
  return x;
}
const c = pin({ m: 'GET', ids: [1, 2] });
// what type is c?`,
    answer: 'line 4 · c: { readonly m: "GET"; readonly ids: readonly [1, 2]; }',
  },
]
