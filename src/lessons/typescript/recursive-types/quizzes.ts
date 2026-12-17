/** Quiz code and answers: language-neutral, verified with scripts/check-ts.mjs (TypeScript 6.0, strict). */
export const quizzes = [
  {
    code: `type Flatten<T> = T extends (infer U)[] ? Flatten<U> : T;

type F = Flatten<number[][][]>;
// what is F?`,
    answer: 'F = number',
  },
  {
    code: `type Paths<T> = {
  [K in keyof T & string]: T[K] extends object
    ? K | \`\${K}.\${Paths<T[K]>}\`
    : K;
}[keyof T & string];

type P = Paths<{ a: { b: { c: 1 } }; d: 2 }>;
// what is P?`,
    answer: 'P = "a" | "d" | "a.b" | "a.b.c"',
  },
  {
    code: `type DeepReadonly<T> = {
  readonly [K in keyof T]: DeepReadonly<T[K]>;
};
declare const s: DeepReadonly<{ tags: string[] }>;
s.tags.push('x');
// what is s, and does line 5 compile?`,
    answer: "s: { readonly tags: readonly string[]; } · line 5 · error TS2339: Property 'push' does not exist on type 'readonly string[]'.",
  },
]
