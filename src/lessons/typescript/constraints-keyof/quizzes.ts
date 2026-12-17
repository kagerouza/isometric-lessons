/** Quiz code and answers: language-neutral, verified with scripts/check-ts.mjs (TypeScript 6.0, strict). */
export const quizzes = [
  {
    code: `function len<T extends { length: number }>(x: T) {
  return x.length;
}
len('hi');
len([1, 2]);
len({ length: 2 });
len(5);
// which calls are errors?`,
    answer: "only line 7: error TS2345: Argument of type 'number' is not assignable to parameter of type '{ length: number; }'.",
  },
  {
    code: `type User = { id: number; name: string };
function getProp<T, K extends keyof T>(
  o: T,
  k: K,
): T[K] {
  return o[k];
}
const u: User = { id: 1, name: 'Ada' };
declare const k: 'id' | 'name';
const v = getProp(u, k);
// what type is v?`,
    answer: 'line 10 · v: string | number',
  },
  {
    code: `type Dict = { [key: string]: boolean };
declare const dk: keyof Dict;
// what type is dk?`,
    answer: 'line 2 · dk: string | number',
  },
]
