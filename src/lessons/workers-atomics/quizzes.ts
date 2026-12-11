/** Quiz code and answers: language-neutral, shared by the en and az articles. */
export const quizzes = [
  {
    code: `const { port1, port2 } = new MessageChannel();
const obj = { n: 1 };
port2.on('message', (m) => {
  console.log(m.n, m === obj);
  port2.close();
});
port1.postMessage(obj);
obj.n = 2;`,
    answer: '1 false',
  },
  {
    code: `const ab = new ArrayBuffer(8);
const sab = new SharedArrayBuffer(8);
const { port1 } = new MessageChannel();
port1.postMessage({ ab, sab }, [ab]);
console.log(ab.byteLength, sab.byteLength);
port1.close();`,
    answer: '0 8',
  },
  {
    code: `const i32 = new Int32Array(new SharedArrayBuffer(4));
console.log(Atomics.wait(i32, 0, 1));
console.log(Atomics.wait(i32, 0, 0, 50));
console.log(Atomics.notify(i32, 0));`,
    answer: 'not-equal · timed-out · 0',
  },
]
