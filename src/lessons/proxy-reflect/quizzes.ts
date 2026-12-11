/** Quiz code and answers: language-neutral, shared by the en and az articles. */
export const quizzes = [
  {
    code: `const base = { _n: 1, get n() { return this._n; } };
const p = new Proxy(base, {
  get: (t, k, r) => (k === '_n' ? 99 : Reflect.get(t, k)),
});
const q = new Proxy(base, {
  get: (t, k, r) => (k === '_n' ? 99 : Reflect.get(t, k, r)),
});
console.log(p.n, q.n);`,
    answer: '1 99',
  },
  {
    code: `const t = {};
Object.defineProperty(t, 'id', { value: 1 });
const p = new Proxy(t, { get: () => 2 });
console.log(p.other);
try { console.log(p.id); } catch (e) { console.log(e.constructor.name); }`,
    answer: '2 · TypeError',
  },
  {
    code: `const proto = new Proxy({}, {
  get: (t, key) => \`missing \${String(key)}\`,
});
const obj = Object.create(proto);
obj.x = 1;
console.log(obj.x, obj.y);`,
    answer: '1 missing y',
  },
]
