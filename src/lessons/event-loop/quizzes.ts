/** Quiz code and answers: language-neutral, shared by the en and az articles. */
export const quizzes = [
  {
    code: `setTimeout(() => console.log(1), 0);

Promise.resolve().then(() => {
  console.log(2);
  setTimeout(() => console.log(3), 0);
  Promise.resolve().then(() => console.log(4));
});

console.log(5);`,
    answer: '5 · 2 · 4 · 1 · 3',
  },
  {
    code: `async function a() {
  console.log(1);
  await b();
  console.log(2);
}
async function b() { console.log(3); }

a();
console.log(4);`,
    answer: '1 · 3 · 4 · 2',
  },
  {
    code: `setTimeout(() => console.log('t1'), 0);
setTimeout(() => {
  console.log('t2');
  Promise.resolve().then(() => console.log('p'));
}, 0);
setTimeout(() => console.log('t3'), 0);`,
    answer: 't1 · t2 · p · t3',
  },
]
