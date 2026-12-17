/** Quiz code and answers: language-neutral, verified with scripts/check-ts.mjs (TypeScript 6.0, strict). */
export const quizzes = [
  {
    code: `const xs = [1, null, 2];
const a = xs.filter((x) => x !== null);
const b = xs.filter(Boolean);`,
    answer: 'line 2 · a: number[] · line 3 · b: (number | null)[]',
  },
  {
    code: `function isStr(v: unknown): v is string {
  return typeof v === 'string';
}

function f(v: string | number) {
  if (!isStr(v)) {
    return v; // type of v?
  }
  return v;   // and here?
}`,
    answer: 'line 7 · v: number · line 9 · v: string',
  },
  {
    code: `const assert = (v: unknown): asserts v is string => {
  if (typeof v !== 'string') throw new Error('!str');
};

const x: unknown = 'hi';
assert(x);`,
    answer:
      'line 6 · error TS2775: Assertions require every name in the call target to be declared with an explicit type annotation.',
  },
]
