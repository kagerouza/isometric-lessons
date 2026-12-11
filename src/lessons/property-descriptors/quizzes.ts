/** Quiz code and answers: language-neutral, shared by the en and az articles. */
export const quizzes = [
  {
    code: `const a = Object.preventExtensions({ x: 1 });
const b = Object.seal({ x: 1 });
const c = Object.freeze({ x: 1 });
for (const o of [a, b, c]) {
  o.x = 2;
  o.y = 3;
  delete o.x;
}
console.log(a, b, c);`,
    answer: '{} { x: 2 } { x: 1 }',
  },
  {
    code: `'use strict';
const cfg = Object.freeze({ tags: ['a'] });
cfg.tags.push('b');
console.log(cfg.tags, Object.isFrozen(cfg.tags));`,
    answer: "[ 'a', 'b' ] false",
  },
  {
    code: `const proto = Object.defineProperty({}, 'kind', { value: 'base' });
const obj = Object.create(proto);
obj.kind = 'own';
console.log(obj.kind, Object.hasOwn(obj, 'kind'));`,
    answer: 'base false',
  },
]
