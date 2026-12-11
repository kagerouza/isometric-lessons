/**
 * Quiz code and answers: language-neutral, verified with scripts/check-ts.mjs (TypeScript 5.8).
 * The first line of each sample names the tsconfig options it was checked with (as header flags).
 */
export const quizzes = [
  {
    code: `// tsconfig: "strict": true, "noImplicitAny": false
function len(s) {
  return s.length;
}
let n: number = null;`,
    answer: "only line 5 · error TS2322: Type 'null' is not assignable to type 'number'.",
  },
  {
    code: `// tsconfig: strict + noUncheckedIndexedAccess
const words = ['hi', 'yo'];
const env: Record<string, string> = {};

for (const w of words) w.length;
words[0].length;
env.HOME.length;`,
    answer: "line 6 · error TS2532: Object is possibly 'undefined'. · line 7 · error TS18048: 'env.HOME' is possibly 'undefined'.",
  },
  {
    code: `// tsconfig: "strict": true
interface Method { on(x: string | number): void }
interface Prop { on: (x: string | number) => void }

const onlyStrings = (x: string) => x.trim();

const a: Method = { on: onlyStrings };
const b: Prop = { on: onlyStrings };`,
    answer:
      "only line 8 · error TS2322: Type '(x: string) => string' is not assignable to type '(x: string | number) => void'.",
  },
]
