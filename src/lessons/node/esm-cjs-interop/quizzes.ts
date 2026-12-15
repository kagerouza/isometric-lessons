/**
 * Quiz code and answers: language-neutral. Each `// path` section was saved as its own file in a fresh
 * temporary folder and the first one run with Node 20.11.0, three times. Output copied verbatim; the
 * temporary folder prints as <dir> and backslashes as slashes.
 */
export const quizzes = [
  {
    code: `// main.mjs
import * as a from './a.cjs';
import * as b from './b.cjs';
console.log(Object.keys(a));
console.log(Object.keys(b));

// a.cjs
const x = 1, y = 2;
module.exports = { x, y };

// b.cjs
function make() { return { x: 1, y: 2 }; }
module.exports = make();`,
    answer: "[ 'default', 'x', 'y' ] · [ 'default' ]",
  },
  {
    code: `// main.js
import('./greet.mjs')
  .then((greet) => console.log(greet('Ana')))
  .catch((e) => console.log(e.message));

// greet.mjs
export default (name) => 'hi ' + name;`,
    answer: 'greet is not a function',
  },
  {
    code: `// main.js
const util = require('./lib/util.js');
console.log(util.twice(21));

// lib/package.json
{ "type": "module" }

// lib/util.js
exports.twice = (n) => n * 2;`,
    answer:
      'stderr · Error [ERR_REQUIRE_ESM]: require() of ES Module <dir>/lib/util.js from <dir>/main.js not supported.',
  },
]
