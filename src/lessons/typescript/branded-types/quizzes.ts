/** Quiz code and answers: language-neutral, verified with scripts/check-ts.mjs (TypeScript 6.0, strict, --run). */
export const quizzes = [
  {
    code: `type UserId = string & { readonly __brand: 'UserId' };
const u = 'u_42' as UserId;

const b = u.__brand;
console.log(b);
// type of b? and what does it print?`,
    answer: 'line 4 · b: "UserId" · run · undefined',
  },
  {
    code: `type UserId = string & { readonly __brand: 'UserId' };
declare const u: UserId;

const a = u;
const b = u.trim();
const c = \`\${u}\`;
// which of a, b, c is still a UserId?`,
    answer: 'only a · line 4 · a: string & { readonly __brand: "UserId"; } · line 5 · b: string · line 6 · c: string',
  },
  {
    code: `// billing.ts
type InvoiceId = string & { readonly __brand: 'Id' };
// shipping.ts
type ParcelId = string & { readonly __brand: 'Id' };

declare const inv: InvoiceId;
const p: ParcelId = inv; // error?`,
    answer: 'no error',
  },
]
