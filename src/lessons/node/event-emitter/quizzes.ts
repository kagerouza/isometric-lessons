/** Quiz code and answers: language-neutral, each run with Node 20.11 and copied verbatim. */
export const quizzes = [
  {
    code: `const EventEmitter = require('node:events');
const e = new EventEmitter();

e.on('x', () => console.log('listener'));
console.log('emit x:', e.emit('x'));
console.log('emit y:', e.emit('y'));`,
    answer: 'listener · emit x: true · emit y: false',
  },
  {
    code: `const EventEmitter = require('node:events');
const e = new EventEmitter();
const b = () => console.log('b');

e.on('x', () => {
  console.log('a');
  e.off('x', b);
});
e.on('x', b);

e.emit('x');
e.emit('x');`,
    answer: 'a · b · a',
  },
  {
    code: `const EventEmitter = require('node:events');
const e = new EventEmitter();

e.once('error', (err) => {
  console.log('handled', err.message);
});
e.emit('error', new Error('one'));

try {
  e.emit('error', new Error('two'));
} catch (err) {
  console.log('threw', err.message);
}`,
    answer: 'handled one · threw two',
  },
]
