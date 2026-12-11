/** Quiz code and answers: language-neutral, verified with scripts/check-ts.mjs (TypeScript 5.8, strict). */
export const quizzes = [
  {
    code: `// globals.ts (no import or export)
declare global {
  interface Window { appVersion: string }
}

window.appVersion = '1.4.0';`,
    answer:
      "line 2 · error TS2669: Augmentations for the global scope can only be directly nested in external modules or ambient module declarations. · line 6 · error TS2339: Property 'appVersion' does not exist on type 'Window & typeof globalThis'.",
  },
  {
    code: `interface Point { x: number }
interface Point { y: number }

type Size = { w: number };
type Size = { h: number };`,
    answer: "line 4 · error TS2300: Duplicate identifier 'Size'. · line 5 · error TS2300: Duplicate identifier 'Size'.",
  },
  {
    code: `interface Config { port: number }
interface Config { port: string }
interface Config { host: string }`,
    answer:
      "line 2 · error TS2717: Subsequent property declarations must have the same type. Property 'port' must be of type 'number', but here has type 'string'.",
  },
]
