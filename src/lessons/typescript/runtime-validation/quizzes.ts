/** Quiz code and answers: language-neutral, verified with scripts/check-ts.mjs --run (TypeScript 6.0, strict). */
export const quizzes = [
  {
    code: `const v: unknown = JSON.parse('{"age":41}');
console.log(v.age + 1);

const w = JSON.parse('{"age":41}');
console.log(w.age + 1);`,
    answer: "only line 2: error TS18046: 'v' is of type 'unknown'.",
  },
  {
    code: `function load<T>(json: string): T {
  return JSON.parse(json);
}

const ids = load<number[]>('"oops"');
console.log(ids.length, typeof ids);`,
    answer: 'no errors · ids: number[] · run · 4 string',
  },
  {
    code: `interface User { name: string; age: number }

function isUser(v: unknown): v is User {
  return typeof v === 'object' && v !== null
    && 'name' in v;
}

const u: unknown = JSON.parse('{"name":"Ana"}');
if (isUser(u)) console.log(u.age.toFixed(0));`,
    answer: "no errors · run · TypeError: Cannot read properties of undefined (reading 'toFixed')",
  },
]
