/**
 * Quiz code and answers: language-neutral. Each `// name.js` section was saved as its own file
 * and the first one run with Node 26.15. Output copied verbatim (stderr lines prefixed).
 */
export const quizzes = [
  {
    code: `// main.js
const m = require('./m');
console.log(m);

// m.js
exports.a = 1;
module.exports = { b: 2 };
exports.c = 3;`,
    answer: '{ b: 2 }',
  },
  {
    code: `// main.js
const x = require('./counter');
x.count++;
const y = require('./counter');
console.log(y.count, x === y);

// counter.js
console.log('loading counter');
module.exports = { count: 0 };`,
    answer: 'loading counter · 1 true',
  },
  {
    code: `// main.js
require('./a');

// a.js
const b = require('./b');
module.exports = { name: 'a' };
console.log('a sees', b.name);

// b.js
const a = require('./a');
module.exports = { name: 'b' };
console.log('b sees', a.name);
setTimeout(() => console.log('later', a.name));`,
    answer:
      "b sees undefined · a sees b · later undefined (plus stderr · Warning: Accessing non-existent property 'name' of module exports inside circular dependency)",
  },
]
