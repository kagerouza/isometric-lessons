/** Quiz code and answers: language-neutral, shared by the en and az articles. */
export const quizzes = [
  {
    code: `const s = AbortSignal.timeout(50);
s.addEventListener('abort', () => console.log('abort:', s.reason.name));
setTimeout(() => console.log('aborted?', s.aborted), 10);
setTimeout(() => console.log('later', s.aborted), 100);`,
    answer: 'aborted? false · abort: TimeoutError · later true',
  },
  {
    code: `const user = new AbortController();
const s = AbortSignal.any([user.signal, AbortSignal.timeout(1000)]);
s.addEventListener('abort', () => {
  console.log('any:', s.reason.name, s.reason === user.signal.reason);
});
user.abort();
console.log('after abort()');`,
    answer: 'any: AbortError true · after abort()',
  },
  {
    code: `const ac = new AbortController();
ac.abort('first');
ac.abort('second');
ac.signal.addEventListener('abort', () => console.log('late listener'));
console.log(ac.signal.reason);
try {
  ac.signal.throwIfAborted();
} catch (e) {
  console.log('threw', e);
}`,
    answer: 'first · threw first',
  },
]
