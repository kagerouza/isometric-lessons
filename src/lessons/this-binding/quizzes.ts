/** Quiz code and answers: language-neutral, shared by the en and az articles. */
export const quizzes = [
  {
    code: `'use strict';
const timer = {
  label: 'timer',
  plain() { return [1].map(function () { return this; }); },
  arrow() { return [1].map(() => this.label); },
};
console.log(timer.plain(), timer.arrow());`,
    answer: "[ undefined ] [ 'timer' ]",
  },
  {
    code: `function sloppy() { return this === globalThis; }
function strict() { 'use strict'; return this; }
console.log(sloppy(), strict());`,
    answer: 'true undefined',
  },
  {
    code: `'use strict';
function Tag(name) { this.name = name; }
const Bound = Tag.bind({ name: 'bound' });
const t = new Bound('fresh');
console.log(t.name, t instanceof Tag);`,
    answer: 'fresh true',
  },
]
