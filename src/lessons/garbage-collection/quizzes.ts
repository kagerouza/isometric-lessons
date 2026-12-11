/** Quiz code and answers: language-neutral, shared by the en and az articles. */
export const quizzes = [
  {
    code: `const listeners = new Set();
function mount() {
  const big = new Array(1000).fill(0);
  const onPing = () => big.length;
  listeners.add(onPing);
  return () => listeners.delete(onPing);
}
const unmountA = mount();
mount();
unmountA();
console.log(listeners.size);`,
    answer: '1',
  },
  {
    code: `const wm = new WeakMap();
console.log(wm.size, typeof wm.keys);
try { wm.set('id', 1); } catch (e) { console.log(e.constructor.name); }`,
    answer: 'undefined undefined · TypeError',
  },
  {
    code: `let obj = { v: 42 };
const ref = new WeakRef(obj);
obj = null;
console.log(ref.deref()?.v);`,
    answer: '42',
  },
]
