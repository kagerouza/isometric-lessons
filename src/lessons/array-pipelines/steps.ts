import type { BaseStep } from '../../components/LessonPlayer'

export const code = `const orders = [
  { id: 'A1', qty: 2, price: 15, paid: true },
  { id: 'B2', qty: 1, price: 40, paid: false },
  { id: 'C3', qty: 3, price: 5, paid: true },
  { id: 'D4', qty: 1, price: 25, paid: true },
];

const totals = orders
  .filter((o) => o.paid)
  .map((o) => o.qty * o.price);

const revenue = totals.reduce((sum, t) => sum + t, 0);

console.log(totals);
console.log(revenue);
console.log(orders.length);`

/** The four stations on the conveyor, left to right. */
export type Zone = 'orders' | 'filter' | 'map' | 'reduce'

export interface Item {
  id: string
  label: string
  /** micro = paid order, webapi = unpaid order, macro = number made by map, stack = running total. */
  tone: 'micro' | 'webapi' | 'macro' | 'stack'
  row: number
}

/** A hand-off drawn as an arrow, from one zone row to another. */
export interface Move {
  from: [Zone, number]
  to: [Zone, number]
}

export interface Step extends BaseStep {
  orders: Item[]
  filtered: Item[]
  mapped: Item[]
  acc?: Item
  moves: Move[]
  /** Keys (`zone-id`) of blocks that pulse this step. */
  focus?: string[]
}

const A1: Item = { id: 'A1', label: 'A1 2×15', tone: 'micro', row: 0 }
const B2: Item = { id: 'B2', label: 'B2 1×40', tone: 'webapi', row: 1 }
const C3: Item = { id: 'C3', label: 'C3 3×5', tone: 'micro', row: 2 }
const D4: Item = { id: 'D4', label: 'D4 1×25', tone: 'micro', row: 3 }
const orders = [A1, B2, C3, D4]

const fA1 = { ...A1, row: 0 }
const fC3 = { ...C3, row: 1 }
const fD4 = { ...D4, row: 2 }
const filtered = [fA1, fC3, fD4]

const mapped: Item[] = [
  { id: 'A1', label: '30', tone: 'macro', row: 0 },
  { id: 'C3', label: '15', tone: 'macro', row: 1 },
  { id: 'D4', label: '25', tone: 'macro', row: 2 },
]

const sum = (label: string): Item => ({ id: 'sum', label, tone: 'stack', row: 1 })

const logged = ['[ 30, 15, 25 ]', '70', '4']

export const steps: Step[] = [
  {
    title: 'Four orders',
    caption: 'orders is an array of four objects. Paid orders are green, the unpaid one is coral. Nothing below will change this array.',
    line: 1,
    orders,
    filtered: [],
    mapped: [],
    moves: [],
    out: [],
  },
  {
    title: 'filter tests A1',
    caption: 'filter calls the callback once per element. o.paid is true for A1, so A1 goes into a new array.',
    line: 9,
    orders,
    filtered: [fA1],
    mapped: [],
    moves: [{ from: ['orders', 0], to: ['filter', 0] }],
    focus: ['filter-A1'],
    out: [],
  },
  {
    title: 'B2 is dropped',
    caption: 'For B2 the callback returns false, so filter leaves it out. B2 is still in orders; filter never removes anything from its input.',
    line: 9,
    orders,
    filtered: [fA1, { ...B2, row: 1 }],
    mapped: [],
    moves: [{ from: ['orders', 1], to: ['filter', 1] }],
    focus: ['filter-B2', 'orders-B2'],
    out: [],
  },
  {
    title: 'C3 and D4 pass',
    caption: 'Both are paid, so both are kept. filter has walked the whole input before map starts: each method builds a full new array.',
    line: 9,
    orders,
    filtered,
    mapped: [],
    moves: [
      { from: ['orders', 2], to: ['filter', 1] },
      { from: ['orders', 3], to: ['filter', 2] },
    ],
    out: [],
  },
  {
    title: 'map turns orders into numbers',
    caption: 'map calls qty * price once per element and puts each result in a new array of the same length. That array is stored in totals.',
    line: 10,
    orders,
    filtered,
    mapped,
    moves: [
      { from: ['filter', 0], to: ['map', 0] },
      { from: ['filter', 1], to: ['map', 1] },
      { from: ['filter', 2], to: ['map', 2] },
    ],
    focus: ['map-A1', 'map-C3', 'map-D4'],
    out: [],
  },
  {
    title: 'reduce starts at 0',
    caption: "The middle array from filter was never stored, so it is garbage now. reduce starts its accumulator at the initial value, 0.",
    line: 12,
    orders,
    filtered: [],
    mapped,
    acc: sum('sum: 0'),
    moves: [],
    focus: ['reduce-sum'],
    out: [],
  },
  {
    title: 'sum + 30',
    caption: 'The callback gets the accumulator and the next element, and whatever it returns becomes the new accumulator: 0 + 30 = 30.',
    line: 12,
    orders,
    filtered: [],
    mapped,
    acc: sum('sum: 30'),
    moves: [{ from: ['map', 0], to: ['reduce', 1] }],
    focus: ['map-A1'],
    out: [],
  },
  {
    title: 'sum + 15',
    caption: '30 + 15 = 45. Many values go in, one value comes out.',
    line: 12,
    orders,
    filtered: [],
    mapped,
    acc: sum('sum: 45'),
    moves: [{ from: ['map', 1], to: ['reduce', 1] }],
    focus: ['map-C3'],
    out: [],
  },
  {
    title: 'sum + 25, revenue = 70',
    caption: 'After the last element, reduce returns the accumulator. 45 + 25 = 70 is stored in revenue.',
    line: 12,
    orders,
    filtered: [],
    mapped,
    acc: sum('sum: 70'),
    moves: [{ from: ['map', 2], to: ['reduce', 1] }],
    focus: ['map-D4', 'reduce-sum'],
    out: [],
  },
  {
    title: 'Logged: totals',
    caption: 'totals is the array map built: one number per paid order.',
    line: 14,
    orders,
    filtered: [],
    mapped,
    acc: sum('sum: 70'),
    moves: [],
    focus: ['map-A1', 'map-C3', 'map-D4'],
    out: logged.slice(0, 1),
  },
  {
    title: 'Logged: revenue',
    caption: 'revenue is the single number reduce produced.',
    line: 15,
    orders,
    filtered: [],
    mapped,
    acc: sum('sum: 70'),
    moves: [],
    focus: ['reduce-sum'],
    out: logged.slice(0, 2),
  },
  {
    title: 'orders is untouched',
    caption: 'Still four orders, B2 included. filter, map and reduce read their input and return something new; none of them mutate the array.',
    line: 16,
    orders,
    filtered: [],
    mapped,
    acc: sum('sum: 70'),
    moves: [],
    focus: orders.map((o) => `orders-${o.id}`),
    out: logged,
  },
  {
    title: 'Done',
    caption: 'filter keeps some elements, map transforms every element, reduce folds them into one value. Chained, each step hands a new array to the next.',
    orders,
    filtered: [],
    mapped,
    acc: sum('sum: 70'),
    moves: [],
    out: logged,
  },
]
