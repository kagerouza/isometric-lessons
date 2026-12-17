/** Quiz code and answers: language-neutral, verified with scripts/check-ts.mjs (TypeScript 6.0, strict). */
export const quizzes = [
  {
    code: `const x = 'a';
let y = x;
const z = x;
// what are y and z?`,
    answer: 'y: string · z: "a"',
  },
  {
    code: `const dirs = ['up', 'down'] as const;
type Dir = (typeof dirs)[number];
// what is Dir?`,
    answer: 'Dir = "up" | "down"',
  },
  {
    code: `type Theme = { mode: string };
const t1 = { mode: 'dark' } satisfies Theme;
const m1 = t1.mode;

const t2 = { mode: 'dark' } as const satisfies Theme;
const m2 = t2.mode;
// what are m1 and m2?`,
    answer: 'line 3 · m1: string · line 6 · m2: "dark"',
  },
]
