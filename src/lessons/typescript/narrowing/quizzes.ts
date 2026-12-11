/** Quiz code and answers: language-neutral, verified with scripts/check-ts.mjs (TypeScript 5.8, strict). */
export const quizzes = [
  {
    code: `function size(s: string | undefined) {
  if (!s) {
    return 0;
  }
  return s.length;
}

size('');   // what does this return?
// and what type is s on line 5?`,
    answer: "s: string on line 5 · size('') returns 0",
  },
  {
    code: `function later(x: string | null) {
  if (x !== null) {
    setTimeout(() => console.log(x.length));
  }
}

function laterReassigned(x: string | null) {
  if (x !== null) {
    setTimeout(() => console.log(x.length));
  }
  x = null;
}`,
    answer: "only line 9: error TS18047: 'x' is possibly 'null'.",
  },
  {
    code: `function same(a: string | number, b: string | boolean) {
  if (a === b) {
    return a; // type of a?
  }
  return a;   // and here?
}`,
    answer: 'line 3 · a: string · line 5 · a: string | number',
  },
]
