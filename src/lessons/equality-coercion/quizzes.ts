/**
 * Quiz code and answers: language-neutral. Each was run in Node 26.15 (scripts/check-dsa-lesson.mjs) with the same
 * output every time; answers are stdout, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `console.log([1] == 1, [1, 2] == '1,2');
console.log(null == false, undefined == 0);
console.log(null >= 0, null > 0);`,
    answer: 'true true · false false · true false',
  },
  {
    code: `const xs = [NaN, 0];
console.log(xs.indexOf(NaN), xs.includes(NaN));
console.log(xs.includes(-0));
console.log(new Set([NaN, NaN, 0, -0]).size);`,
    answer: '-1 true · true · 2',
  },
  {
    code: `// "Show the price, or a placeholder if it's unset."
function priceLabel(price) {
  if (!price) return 'price on request';
  return '$' + price.toFixed(2);
}

// price comes from the API: a number, or null
// when the shop has not set one yet.
for (const p of [9.5, 0, null]) {
  console.log(priceLabel(p));
}`,
    answer: '$9.50 · price on request · price on request',
  },
]
