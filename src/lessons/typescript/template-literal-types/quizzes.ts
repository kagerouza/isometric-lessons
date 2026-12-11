/** Quiz code and answers: language-neutral, verified with scripts/check-ts.mjs (TypeScript 5.8, strict). */
export const quizzes = [
  {
    code: `type Cell = \`\${'a' | 'b'}\${1 | 2 | 3}\`;
// what is Cell?`,
    answer: 'Cell = "a1" | "a2" | "a3" | "b1" | "b2" | "b3"',
  },
  {
    code: `type Split<S> =
  S extends \`\${infer A}.\${infer B}\` ? [A, B] : [S];

type T = Split<'a.b.c'>;
// what is T?`,
    answer: 'T = ["a", "b.c"]',
  },
  {
    code: `type Getter = \`get\${string}\`;
const a: Getter = 'getName';
const b: Getter = 'get';
const c: Getter = 'Get';

type H = \`on\${Capitalize<string>}\`;
const d: H = 'onclick';
// which lines are errors?`,
    answer: `line 4 · error TS2322: Type '"Get"' is not assignable to type '\`get\${string}\`'. · line 7 · error TS2322: Type '"onclick"' is not assignable to type '\`on\${Capitalize<string>}\`'.`,
  },
]
