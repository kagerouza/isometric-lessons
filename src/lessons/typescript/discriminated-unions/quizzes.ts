/** Quiz code and answers: language-neutral, verified with scripts/check-ts.mjs (TypeScript 5.8, strict). */
export const quizzes = [
  {
    code: `type Res =
  | { ok: true; value: number }
  | { ok: false; error: string };

function show(r: Res) {
  if (r.ok) return r.value;
  return r.error; // what is r here?
}`,
    answer: 'line 7 · r: { ok: false; error: string; }',
  },
  {
    code: `type A = { kind: string; a: number };
type B = { kind: 'b'; b: number };

function get(x: A | B) {
  if (x.kind === 'b') return x.b;
  return 0;
}`,
    answer:
      "line 5 · error TS2339: Property 'b' does not exist on type 'A | B'. Property 'b' does not exist on type 'A'.",
  },
  {
    code: `type Light = 'red' | 'green' | 'amber';

function next(l: Light): Light {
  switch (l) {
    case 'red': return 'green';
    case 'green': return 'amber';
  }
}`,
    answer:
      "line 3 · error TS2366: Function lacks ending return statement and return type does not include 'undefined'.",
  },
]
