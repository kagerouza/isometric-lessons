import type { BaseStep } from '../../components/LessonPlayer'

export const code = `// main.mjs  (run: node main.mjs)
import { count, inc } from './counter.mjs';
import './logger.mjs';
console.log('main sees', count);
inc();
console.log('main sees', count);
try { count = 99; } catch (e) { console.log(e.message); }

// counter.mjs
console.log('counter runs');
export let count = 0;
export function inc() { count++; }

// logger.mjs
import { count, inc } from './counter.mjs';
inc();
console.log('logger sees', count);`

export type ModId = 'main' | 'counter' | 'logger'
export type Status = 'hidden' | 'parsed' | 'linked' | 'evaluating' | 'evaluated'

export interface Step extends BaseStep {
  /** 0 = construction (parse), 1 = instantiation (link), 2 = evaluation. */
  phase: 0 | 1 | 2
  mods: Record<ModId, Status>
  /** counter.mjs's `count` slot: null before linking, 'TDZ' until line 11 runs. */
  count: null | 'TDZ' | number
  /** The count slot changed during this step. */
  wrote?: boolean
  /** Which importer is reading `count` through its binding this step. */
  read?: 'main' | 'logger'
  /** main tried to assign to its import. */
  blocked?: boolean
}

const parsed: Record<ModId, Status> = { main: 'parsed', counter: 'parsed', logger: 'parsed' }
const linked: Record<ModId, Status> = { main: 'linked', counter: 'linked', logger: 'linked' }

const o1 = ['counter runs']
const o2 = [...o1, 'logger sees 1']
const o3 = [...o2, 'main sees 1']
const o4 = [...o3, 'main sees 2']
const o5 = [...o4, 'Assignment to constant variable.']

export const steps: Step[] = [
  {
    title: 'Construction: parse the entry',
    caption:
      'node main.mjs fetches and parses main.mjs. Nothing runs yet. The parser only collects the import and export statements, which must sit at the top level.',
    line: 2,
    phase: 0,
    mods: { main: 'parsed', counter: 'hidden', logger: 'hidden' },
    count: null,
    out: [],
  },
  {
    title: 'Construction: follow the imports',
    caption:
      'The loader fetches and parses counter.mjs and logger.mjs. logger also imports counter, but each URL gets one module record, so the graph has three nodes, not four.',
    line: 15,
    phase: 0,
    mods: parsed,
    count: null,
    out: [],
  },
  {
    title: 'Linking: create the slots',
    caption:
      "Instantiation gives counter an environment. inc is a function declaration, so it is ready now. count is a let: it exists but stays uninitialised (in the TDZ) until its line runs.",
    line: 11,
    phase: 1,
    mods: linked,
    count: 'TDZ',
    out: [],
  },
  {
    title: 'Linking: wire the imports',
    caption:
      "main's and logger's imports are not copies. Each is wired to counter's own slot, so reading count anywhere reads that one slot. Still nothing has run.",
    line: 2,
    phase: 1,
    mods: linked,
    count: 'TDZ',
    out: [],
  },
  {
    title: 'Evaluation: deepest first',
    caption:
      "Evaluation is depth-first, post-order: a module's dependencies run before its own body, in import order. main needs counter first, so counter's body runs first.",
    line: 10,
    phase: 2,
    mods: { main: 'linked', counter: 'evaluating', logger: 'linked' },
    count: 'TDZ',
    out: o1,
  },
  {
    title: 'count leaves the TDZ',
    caption: 'let count = 0 initialises the slot. counter.mjs reaches its end and is marked evaluated; it will never run again.',
    line: 11,
    phase: 2,
    mods: { main: 'linked', counter: 'evaluated', logger: 'linked' },
    count: 0,
    wrote: true,
    out: o1,
  },
  {
    title: 'logger runs next',
    caption:
      "main's second import is logger. Its own dependency, counter, is already done, so its body runs. inc() changes counter's slot from 0 to 1.",
    line: 16,
    phase: 2,
    mods: { main: 'linked', counter: 'evaluated', logger: 'evaluating' },
    count: 1,
    wrote: true,
    out: o1,
  },
  {
    title: 'logger reads through the link',
    caption: 'Reading count follows the binding to counter and finds 1.',
    line: 17,
    phase: 2,
    mods: { main: 'linked', counter: 'evaluated', logger: 'evaluating' },
    count: 1,
    read: 'logger',
    out: o2,
  },
  {
    title: 'main runs last',
    caption:
      "main never called inc, yet it sees 1. Its count is the same slot logger changed. In CommonJS, const { count } = require() would have copied the value instead.",
    line: 4,
    phase: 2,
    mods: { main: 'evaluating', counter: 'evaluated', logger: 'evaluated' },
    count: 1,
    read: 'main',
    out: o3,
  },
  {
    title: 'inc() again',
    caption: "inc runs counter's code, which may reassign its own let. The slot becomes 2.",
    line: 5,
    phase: 2,
    mods: { main: 'evaluating', counter: 'evaluated', logger: 'evaluated' },
    count: 2,
    wrote: true,
    out: o3,
  },
  {
    title: 'A live binding',
    caption: 'Same import, new value: main sees 2. Importers always see the exporter\'s latest assignment.',
    line: 6,
    phase: 2,
    mods: { main: 'evaluating', counter: 'evaluated', logger: 'evaluated' },
    count: 2,
    read: 'main',
    out: o4,
  },
  {
    title: 'Imports are read-only',
    caption:
      "Live does not mean writable. Assigning to an import throws a TypeError, as if it were a const. Only counter's own code can change count.",
    line: 7,
    phase: 2,
    mods: { main: 'evaluating', counter: 'evaluated', logger: 'evaluated' },
    count: 2,
    blocked: true,
    out: o5,
  },
  {
    title: 'Done',
    caption:
      'Parse the whole graph, link every import to its export slot, then run each module once, dependencies first. Imports are read-only views of slots the exporter owns.',
    phase: 2,
    mods: { main: 'evaluated', counter: 'evaluated', logger: 'evaluated' },
    count: 2,
    out: o5,
  },
]
