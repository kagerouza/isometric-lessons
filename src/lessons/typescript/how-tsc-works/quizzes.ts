/**
 * Quiz code and answers: language-neutral. Diagnostics verified with scripts/check-ts.mjs (TypeScript 5.8,
 * strict; quiz 2 with `// @erasableSyntaxOnly: true`), emitted JS with ts.transpileModule (target ES2022),
 * runtime output with check-ts --run.
 */
export const quizzes = [
  {
    code: `declare const VERSION: string;
type Id = string;
enum Color { Red }
class Box {
  constructor(public size: number) {}
}
let id: Id = VERSION;
// which lines leave something in the JS?`,
    answer:
      'lines 3–7 · var Color; (function (Color) { Color[Color["Red"] = 0] = "Red"; })(Color || (Color = {})); class Box { size; constructor(size) { this.size = size; } } let id = VERSION;',
  },
  {
    code: `// tsconfig: "erasableSyntaxOnly": true
declare const VERSION: string;
type Id = string;
enum Color { Red }
class Box {
  constructor(public size: number) {}
}
let id: Id = VERSION;`,
    answer:
      "line 4 · error TS1294: This syntax is not allowed when 'erasableSyntaxOnly' is enabled. · line 6 · error TS1294: (same)",
  },
  {
    code: `const n: number = JSON.parse('"seven"');
console.log(typeof n, n.toFixed);`,
    answer: 'no tsc errors · run · string undefined',
  },
]
