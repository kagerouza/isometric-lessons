import type { BaseStep } from '../../components/LessonPlayer'

export const code = `const target = {
  name: 'Ada',
  get greeting() { return 'hi ' + this.name; },
};

const user = new Proxy(target, {
  get(t, key, receiver) {
    console.log('get', key);
    return Reflect.get(t, key, receiver);
  },
  set(t, key, value, receiver) {
    if (key === 'age' && !Number.isInteger(value)) {
      throw new TypeError('age must be an integer');
    }
    return Reflect.set(t, key, value, receiver);
  },
  has(t, key) {
    return !String(key).startsWith('_') && Reflect.has(t, key);
  },
});

console.log(user.greeting);
user.age = 36;
try { user.age = 'old'; } catch (e) { console.log(e.message); }
target._token = 'x';
console.log('_token' in user, 'age' in user, target.age);`

export type Zone = 'caller' | 'proxy' | 'target'
export type TrapName = 'get' | 'set' | 'has'

export interface Prop {
  id: string
  label: string
}

export interface Op {
  /** Same id across steps = the block slides; a new id drops in fresh. */
  id: string
  label: string
  at: Zone
  /** in flight (amber), rejected / false (coral). */
  state?: 'live' | 'rejected'
}

export interface Step extends BaseStep {
  proxy: boolean
  /** Own properties of target, back row first. */
  props: Prop[]
  op?: Op
  /** The handler trap that is running. */
  trap?: TrapName
  /** The target property being read or written. */
  hit?: string
  /** An arrow for the hop this step makes. */
  flow?: { from: Zone; to: Zone }
}

const name: Prop = { id: 'name', label: "name: 'Ada'" }
const greeting: Prop = { id: 'greeting', label: 'get greeting' }
const age: Prop = { id: 'age', label: 'age: 36' }
const token: Prop = { id: 'token', label: "_token: 'x'" }

const o1 = ['get greeting', 'get name']
const o2 = [...o1, 'hi Ada']
const o3 = [...o2, 'age must be an integer']
const o4 = [...o3, 'false true 36']

export const steps: Step[] = [
  {
    title: 'A plain target',
    caption: 'target is an ordinary object: one data property and one getter. Nothing is intercepted yet.',
    line: 1,
    proxy: false,
    props: [name, greeting],
    out: [],
  },
  {
    title: 'new Proxy(target, handler)',
    caption:
      'user is a new object that stands in front of target. Every operation on user asks the handler first. Traps the handler leaves out pass straight through.',
    line: 6,
    proxy: true,
    props: [name, greeting],
    out: [],
  },
  {
    title: 'user.greeting: the get trap fires',
    caption: 'Reading a property on the proxy calls handler.get(target, key, receiver). The trap logs before doing anything else.',
    line: 8,
    proxy: true,
    props: [name, greeting],
    op: { id: 'g1', label: 'get greeting', at: 'proxy', state: 'live' },
    trap: 'get',
    flow: { from: 'caller', to: 'proxy' },
    out: ['get greeting'],
  },
  {
    title: 'Reflect.get forwards it',
    caption:
      'Reflect.get does the normal lookup on target. Passing receiver means the getter runs with this = user, the proxy, not target.',
    line: 9,
    proxy: true,
    props: [name, greeting],
    op: { id: 'g1', label: 'get greeting', at: 'target', state: 'live' },
    hit: 'greeting',
    flow: { from: 'proxy', to: 'target' },
    out: ['get greeting'],
  },
  {
    title: 'this.name comes back through the gate',
    caption:
      'Inside the getter, this is the proxy, so this.name is a second trapped read. Forward without receiver and this would be target: the read would skip the trap and log nothing.',
    line: 3,
    proxy: true,
    props: [name, greeting],
    op: { id: 'g2', label: 'get name', at: 'proxy', state: 'live' },
    trap: 'get',
    flow: { from: 'target', to: 'proxy' },
    out: o1,
  },
  {
    title: "'hi Ada' returns to the caller",
    caption: "The inner read finds name on target, the getter builds 'hi Ada', and the value travels back out through the proxy.",
    line: 22,
    proxy: true,
    props: [name, greeting],
    op: { id: 'r1', label: "'hi Ada'", at: 'caller' },
    hit: 'name',
    flow: { from: 'target', to: 'caller' },
    out: o2,
  },
  {
    title: 'user.age = 36: the set trap checks it',
    caption: 'Assignment calls handler.set. 36 is an integer, so the check passes.',
    line: 12,
    proxy: true,
    props: [name, greeting],
    op: { id: 's1', label: 'set age = 36', at: 'proxy', state: 'live' },
    trap: 'set',
    flow: { from: 'caller', to: 'proxy' },
    out: o2,
  },
  {
    title: 'Reflect.set writes target',
    caption:
      'Reflect.set does the default assignment and returns true. target gets an own age property. The proxy itself still holds nothing.',
    line: 15,
    proxy: true,
    props: [name, greeting, age],
    op: { id: 's1', label: 'set age = 36', at: 'target', state: 'live' },
    hit: 'age',
    flow: { from: 'proxy', to: 'target' },
    out: o2,
  },
  {
    title: "user.age = 'old' is refused",
    caption: 'The trap throws before it reaches Reflect.set. target never sees the write; age stays 36.',
    line: 13,
    proxy: true,
    props: [name, greeting, age],
    op: { id: 's2', label: "set age='old'", at: 'proxy', state: 'rejected' },
    trap: 'set',
    flow: { from: 'caller', to: 'proxy' },
    out: o2,
  },
  {
    title: 'The caller catches it',
    caption: 'The TypeError propagates out of the assignment like any other exception, and the catch block logs its message.',
    line: 24,
    proxy: true,
    props: [name, greeting, age],
    op: { id: 's2', label: 'TypeError', at: 'caller', state: 'rejected' },
    flow: { from: 'proxy', to: 'caller' },
    out: o3,
  },
  {
    title: 'Writing to target directly',
    caption:
      'This line uses target, not user, so no trap runs and no check happens. A proxy only guards code that goes through it: keep the target private.',
    line: 25,
    proxy: true,
    props: [name, greeting, age, token],
    op: { id: 't1', label: "_token = 'x'", at: 'target', state: 'live' },
    hit: 'token',
    flow: { from: 'caller', to: 'target' },
    out: o3,
  },
  {
    title: "'_token' in user: the has trap hides it",
    caption: "The in operator calls handler.has. Keys starting with _ get false without asking target, even though target has _token.",
    line: 18,
    proxy: true,
    props: [name, greeting, age, token],
    op: { id: 'h1', label: 'has _token', at: 'proxy', state: 'rejected' },
    trap: 'has',
    flow: { from: 'caller', to: 'proxy' },
    out: o3,
  },
  {
    title: "'age' in user forwards",
    caption: "For age, Reflect.has asks target, which says true. target.age skips the proxy again, so nothing logs 'get age'.",
    line: 26,
    proxy: true,
    props: [name, greeting, age, token],
    op: { id: 'h2', label: 'has age', at: 'target', state: 'live' },
    hit: 'age',
    flow: { from: 'proxy', to: 'target' },
    out: o4,
  },
  {
    title: 'Done',
    caption:
      'Every operation on the proxy runs a trap if one exists. The trap decides; Reflect does the default. Code holding target bypasses all of it.',
    proxy: true,
    props: [name, greeting, age, token],
    out: o4,
  },
]
