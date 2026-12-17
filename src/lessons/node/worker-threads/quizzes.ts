/** Quiz code and answers: language-neutral, verified with Node 26.15 (same output on every run). */
export const quizzes = [
  {
    code: `const wt = require('node:worker_threads');

class Point {
  constructor(x, y) { this.x = x; this.y = y; }
}

const { port1, port2 } = new wt.MessageChannel();
port2.on('message', (m) => {
  console.log(m, m instanceof Point);
  port2.close();
});
port1.postMessage(new Point(1, 2));`,
    answer: '{ x: 1, y: 2 } false',
  },
  {
    code: `const wt = require('node:worker_threads');

const { port1 } = new wt.MessageChannel();
try {
  port1.postMessage({ id: 1, done() {} });
  console.log('sent');
} catch (err) {
  console.log(err.name);
}
port1.close();`,
    answer: 'DataCloneError',
  },
  {
    code: `const wt = require('node:worker_threads');

const { port1, port2 } = new wt.MessageChannel();
port2.on('message', (m) => {
  console.log('got', m.length);
  port2.close();
});

const u8 = new Uint8Array([1, 2, 3, 4]);
port1.postMessage(u8, [u8.buffer]);
console.log('sent', u8.length);`,
    answer: 'sent 0 · got 4',
  },
]
