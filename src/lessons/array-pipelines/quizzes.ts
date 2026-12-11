/** Code samples, quiz code and answers: language-neutral, shared by the en and az articles. */
export const syntaxSample = `const orders = [
  { id: 'A1', qty: 2, price: 15, customer: { name: 'Ada' } },
  { id: 'B2', qty: 1, price: 40 },
];
const lines = orders.map(({ id, qty, price, customer }) => ({
  id,
  total: qty * price,
  name: customer?.name ?? 'guest',
}));
const [first, ...rest] = lines;
const zeroed = { ...first, total: 0 };
console.log(lines);
console.log(first.total, rest.length, zeroed);`

export const quizzes = [
  {
    code: `const totals = [];
try { console.log(totals.reduce((s, t) => s + t)); }
catch (e) { console.log(e.message); }
console.log(totals.reduce((s, t) => s + t, 0));`,
    answer: 'Reduce of empty array with no initial value · 0',
  },
  {
    code: `const a = { id: 1, tags: ['new'] };
const b = { ...a, id: 2 };
b.tags.push('sale');
console.log(a.id, a.tags);`,
    answer: "1 [ 'new', 'sale' ]",
  },
  {
    code: `const order = { id: 'A1', note: null, customer: null };
const { id, qty = 1, note = '-' } = order;
console.log(id, qty, note);
console.log(order.customer?.name ?? 'guest');`,
    answer: 'A1 1 null · guest',
  },
]
