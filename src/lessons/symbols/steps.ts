import type { BaseStep } from '../../components/LessonPlayer'

export const code = `const id = Symbol('id');
const user = { name: 'Ada', [id]: 42 };

console.log(Object.keys(user), JSON.stringify(user), user[id]);
console.log(Symbol('id') === id, Symbol.for('app') === Symbol.for('app'));

const range = {
  from: 1,
  to: 3,
  *[Symbol.iterator]() {
    for (let i = this.from; i <= this.to; i++) yield i;
  },
};
console.log([...range]);

const price = {
  [Symbol.toPrimitive](hint) {
    return hint === 'number' ? 9.5 : '$9.50';
  },
  get [Symbol.toStringTag]() { return 'Price'; },
};
console.log(+price, \`\${price}\`, price + 1);
console.log(Object.prototype.toString.call(price));`

export type ObjId = 'user' | 'range' | 'price'
export type Zone = ObjId | 'registry'

export interface Step extends BaseStep {
  objects: ObjId[]
  registry: boolean
  /** An operation hovering over the object it reads. New id → drops in fresh. */
  probe?: { id: string; label: string; on: Zone; miss?: boolean }
  /** Key plates the probe actually reads (by key id). */
  hits?: string[]
}

const o1 = ['[ \'name\' ] {"name":"Ada"} 42']
const o2 = [...o1, 'false true']
const o3 = [...o2, '[ 1, 2, 3 ]']
const o4 = [...o3, '9.5 $9.50 $9.501']
const o5 = [...o4, '[object Price]']

export const steps: Step[] = [
  {
    title: 'Symbol() makes a unique key',
    caption:
      "Symbol('id') creates a brand-new value; 'id' is only a description for debugging. Used as a computed key, it sits on user beside the string key name.",
    line: 2,
    objects: ['user'],
    registry: false,
    out: [],
  },
  {
    title: 'Object.keys skips it',
    caption: 'Object.keys, for…in and Object.entries list string keys only. The symbol key is not hidden for privacy; these APIs just never look at symbols.',
    line: 4,
    objects: ['user'],
    registry: false,
    probe: { id: 'keys', label: 'Object.keys', on: 'user' },
    hits: ['name'],
    out: [],
  },
  {
    title: 'So does JSON.stringify',
    caption: 'JSON has no way to write a symbol, so stringify drops symbol keys, and any property whose value is a symbol, without a word.',
    line: 4,
    objects: ['user'],
    registry: false,
    probe: { id: 'json', label: 'JSON.stringify', on: 'user' },
    hits: ['name'],
    out: [],
  },
  {
    title: 'user[id] reads it',
    caption: 'Anyone holding the id value can read and write the property normally. Object.getOwnPropertySymbols and Reflect.ownKeys would list it too.',
    line: 4,
    objects: ['user'],
    registry: false,
    probe: { id: 'read-id', label: 'user[id]', on: 'user' },
    hits: ['id'],
    out: o1,
  },
  {
    title: 'Another Symbol(\'id\') is a stranger',
    caption: "A second Symbol('id') has the same description and is still a different value. It is not equal to id, and user[Symbol('id')] would be undefined.",
    line: 5,
    objects: ['user'],
    registry: false,
    probe: { id: 'fresh', label: "Symbol('id')", on: 'user', miss: true },
    hits: [],
    out: o1,
  },
  {
    title: 'Symbol.for shares one',
    caption:
      "Symbol.for('app') looks the name up in a global registry and creates the symbol only the first time. Every later call, in any module, gets the same value.",
    line: 5,
    objects: ['user'],
    registry: true,
    probe: { id: 'for', label: "Symbol.for", on: 'registry' },
    hits: ['app'],
    out: o2,
  },
  {
    title: 'range defines Symbol.iterator',
    caption:
      'for…of, spread and destructuring all start by calling obj[Symbol.iterator](). range supplies that method as a generator, so it plugs into all of them.',
    line: 10,
    objects: ['user', 'range'],
    registry: true,
    out: o2,
  },
  {
    title: '[...range] calls the hook',
    caption:
      'Spread finds Symbol.iterator, calls it with this = range, and calls next() until done is true. The generator reads from and to through this.',
    line: 14,
    objects: ['user', 'range'],
    registry: true,
    probe: { id: 'spread', label: '[...range]', on: 'range' },
    hits: ['iter', 'from', 'to'],
    out: o3,
  },
  {
    title: 'price defines Symbol.toPrimitive',
    caption:
      "When JavaScript needs a primitive from an object, it calls Symbol.toPrimitive first if there is one, with a hint: 'number', 'string' or 'default'.",
    line: 17,
    objects: ['user', 'range', 'price'],
    registry: true,
    out: o3,
  },
  {
    title: "+price: hint 'number'",
    caption: "Unary plus wants a number, so the hint is 'number' and the hook returns 9.5.",
    line: 22,
    objects: ['user', 'range', 'price'],
    registry: true,
    probe: { id: 'plus', label: '+price', on: 'price' },
    hits: ['prim'],
    out: o3,
  },
  {
    title: "Template literal: hint 'string'",
    caption: "A template literal converts with hint 'string', so the hook returns '$9.50'.",
    line: 22,
    objects: ['user', 'range', 'price'],
    registry: true,
    probe: { id: 'tpl', label: '`${price}`', on: 'price' },
    hits: ['prim'],
    out: o3,
  },
  {
    title: "price + 1: hint 'default'",
    caption:
      "Binary + can't know if you mean maths or text, so the hint is 'default'. This hook treats it as text: '$9.50' + 1 is '$9.501'.",
    line: 22,
    objects: ['user', 'range', 'price'],
    registry: true,
    probe: { id: 'add', label: 'price + 1', on: 'price' },
    hits: ['prim'],
    out: o4,
  },
  {
    title: 'Symbol.toStringTag names it',
    caption:
      'Object.prototype.toString reads Symbol.toStringTag to fill in [object …]. That is where [object Map] comes from. It plays no part in + or template literals.',
    line: 23,
    objects: ['user', 'range', 'price'],
    registry: true,
    probe: { id: 'tag', label: 'toString.call', on: 'price' },
    hits: ['tag'],
    out: o5,
  },
  {
    title: 'Done',
    caption:
      'Symbols are keys that cannot collide. The well-known ones are keys the language itself looks up, so defining them changes how built-in syntax treats your object.',
    objects: ['user', 'range', 'price'],
    registry: true,
    out: o5,
  },
]
