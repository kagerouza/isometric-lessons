/** Quiz code and answers: language-neutral, shared by the en and az articles. */
export const quizzes = [
  {
    code: `class Even {
  static [Symbol.hasInstance](n) { return n % 2 === 0; }
}
console.log(4 instanceof Even, 3 instanceof Even, new Even() instanceof Even);`,
    answer: 'true false false',
  },
  {
    code: `const tag = Symbol('tag');
const a = { x: 1, [tag]: 'secret' };
const b = { ...a };
console.log(b[tag], JSON.stringify(b), Object.getOwnPropertySymbols(b).length);`,
    answer: 'secret {"x":1} 1',
  },
  {
    code: `const t = { [Symbol.toPrimitive](hint) { return hint; } };
console.log(\`\${t}\`, t + '', t * 1, [t] + '');`,
    answer: 'string default NaN string',
  },
]
