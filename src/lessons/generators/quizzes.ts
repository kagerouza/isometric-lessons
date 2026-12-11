/** Quiz code and answers: language-neutral, shared by the en and az articles. */
export const quizzes = [
  {
    code: `function* naturals() { let n = 0; while (true) yield n++; }
function* take(it, k) {
  for (const v of it) { if (k-- <= 0) return; yield v; }
}
console.log([...take(naturals(), 3)]);`,
    answer: '[ 0, 1, 2 ]',
  },
  {
    code: `function* g() {
  try { yield 1; yield 2; }
  finally { console.log('cleanup'); }
}
for (const v of g()) { console.log(v); break; }
console.log([...g()]);`,
    answer: '1 · cleanup · cleanup · [ 1, 2 ]',
  },
  {
    code: `function* g() { yield 'a'; return 'b'; }
const it = g();
it.next();
console.log([...g()], it.next());`,
    answer: "[ 'a' ] { value: 'b', done: true }",
  },
]
