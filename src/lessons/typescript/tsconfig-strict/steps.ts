import type { BaseStep } from '../../../components/LessonPlayer'

// Verified with scripts/check-ts.mjs (TypeScript 6.0). The same file was checked once per step with
// header flags: `// @strict: false`, then each flag below switched on in turn, then `// @strict: true`,
// then the two flags beyond strict. The panel shows that run's diagnostics and ^? types.
export const code = `function shout(msg) {
  return msg.toUpperCase();
}

const ages = new Map<string, number>();
const age = ages.get('ann');
age.toFixed(1);

class Account {
  owner: string;
}

try {
  shout('hi');
} catch (e) {
  console.log(e.message);
}

const tags = ['a', 'b'];
const t = tags[5];
t.length;

interface Opts { debug?: boolean }
const o: Opts = { debug: undefined };`

/** The flags this lesson flips, in order. The first four are part of strict. */
export type Flag = 'implicitAny' | 'nullChecks' | 'propInit' | 'catchUnknown' | 'indexed' | 'exactOpt'

export type FlagState = 'off' | 'on' | 'flip'
/** quiet: compiles silently · focus: the line we're looking at · error: reported */
export type ResultState = 'quiet' | 'focus' | 'error'

export interface Step extends BaseStep {
  flags: Record<Flag, FlagState>
  results: Record<Flag, { state: ResultState; label: string }>
  /** strict: true is set (lights the strict zone). */
  strict: boolean
}

const MSG = 'line 1 · msg: any'
const E_MSG = "line 1 · error TS7006: Parameter 'msg' implicitly has an 'any' type."
const AGE = 'line 6 · age: number'
const AGE_U = 'line 6 · age: number | undefined'
const E_AGE = "line 7 · error TS18048: 'age' is possibly 'undefined'."
const E_OWNER = "line 10 · error TS2564: Property 'owner' has no initializer and is not definitely assigned in the constructor."
const E_ANY = 'line 16 · e: any'
const E_CATCH = "line 16 · error TS18046: 'e' is of type 'unknown'."
const E_UNK = 'line 16 · e: unknown'
const T_U = 'line 20 · t: string | undefined'
const E_T = "line 21 · error TS18048: 't' is possibly 'undefined'."
const E_OPT =
  "line 24 · error TS2375: Type '{ debug: undefined; }' is not assignable to type 'Opts' with 'exactOptionalPropertyTypes: true'."

const quiet = {
  implicitAny: { state: 'quiet', label: 'msg: any' },
  nullChecks: { state: 'quiet', label: 'age: number' },
  propInit: { state: 'quiet', label: 'owner' },
  catchUnknown: { state: 'quiet', label: 'e: any' },
  indexed: { state: 'quiet', label: 't: string' },
  exactOpt: { state: 'quiet', label: 'debug' },
} satisfies Step['results']

const err = {
  implicitAny: { state: 'error', label: 'TS7006' },
  nullChecks: { state: 'error', label: 'TS18048' },
  propInit: { state: 'error', label: 'TS2564' },
  catchUnknown: { state: 'error', label: 'TS18046' },
  indexed: { state: 'error', label: 'TS18048' },
  exactOpt: { state: 'error', label: 'TS2375' },
} satisfies Step['results']

const off: Step['flags'] = {
  implicitAny: 'off',
  nullChecks: 'off',
  propInit: 'off',
  catchUnknown: 'off',
  indexed: 'off',
  exactOpt: 'off',
}
const strictOn: Step['flags'] = { ...off, implicitAny: 'on', nullChecks: 'on', propInit: 'on', catchUnknown: 'on' }
const strictErrs: Step['results'] = { ...quiet, implicitAny: err.implicitAny, nullChecks: err.nullChecks, propInit: err.propInit, catchUnknown: err.catchUnknown }
const strictOut = [E_MSG, MSG, AGE_U, E_AGE, E_OWNER, E_CATCH, E_UNK]

export const steps: Step[] = [
  {
    title: 'Loose mode: any everywhere',
    caption:
      'With strict: false, a parameter without a type silently becomes any. Anything you do with msg type-checks, including typos.',
    line: 1,
    flags: off,
    results: { ...quiet, implicitAny: { state: 'focus', label: 'msg: any' } },
    strict: false,
    out: [MSG],
  },
  {
    title: 'Loose mode: no undefined',
    caption:
      'Without strictNullChecks, undefined is not part of any type. Map.get claims to return number, so age.toFixed passes, and crashes at runtime because ann is missing.',
    line: 7,
    flags: off,
    results: { ...quiet, nullChecks: { state: 'focus', label: 'age: number' } },
    strict: false,
    out: [MSG, AGE],
  },
  {
    title: 'Loose mode: e is any',
    caption: 'A caught value is any, so e.message is allowed even though anything can be thrown, including a string.',
    line: 16,
    flags: off,
    results: { ...quiet, catchUnknown: { state: 'focus', label: 'e: any' } },
    strict: false,
    out: [MSG, AGE, E_ANY],
  },
  {
    title: 'noImplicitAny',
    caption: 'Turn on noImplicitAny and an any you didn\'t write becomes an error. msg needs a type annotation.',
    line: 1,
    flags: { ...off, implicitAny: 'flip' },
    results: { ...quiet, implicitAny: err.implicitAny },
    strict: false,
    out: [E_MSG, MSG, AGE, E_ANY],
  },
  {
    title: 'strictNullChecks',
    caption:
      'Now null and undefined are their own types. Map.get returns number | undefined, and calling toFixed on it is an error until you check.',
    line: 7,
    flags: { ...off, implicitAny: 'on', nullChecks: 'flip' },
    results: { ...quiet, implicitAny: err.implicitAny, nullChecks: err.nullChecks },
    strict: false,
    out: [E_MSG, MSG, AGE_U, E_AGE, E_ANY],
  },
  {
    title: 'strictPropertyInitialization',
    caption:
      'owner is declared as string, but nothing ever assigns it, so a new Account would hold undefined. This flag requires strictNullChecks.',
    line: 10,
    flags: { ...off, implicitAny: 'on', nullChecks: 'on', propInit: 'flip' },
    results: { ...quiet, implicitAny: err.implicitAny, nullChecks: err.nullChecks, propInit: err.propInit },
    strict: false,
    out: [E_MSG, MSG, AGE_U, E_AGE, E_OWNER, E_ANY],
  },
  {
    title: 'useUnknownInCatchVariables',
    caption: 'The catch variable becomes unknown instead of any. You must narrow it, for example with instanceof Error, before reading .message.',
    line: 16,
    flags: { ...strictOn, catchUnknown: 'flip' },
    results: strictErrs,
    strict: false,
    out: strictOut,
  },
  {
    title: 'strict: true',
    caption:
      'One switch turns on all four, plus strictFunctionTypes, strictBindCallApply, noImplicitThis, alwaysStrict and strictBuiltinIteratorReturn. Same errors here: the rest found nothing in this file.',
    flags: strictOn,
    results: strictErrs,
    strict: true,
    out: strictOut,
  },
  {
    title: 'noUncheckedIndexedAccess',
    caption:
      'Not part of strict. Indexing an array or record now adds undefined, because index 5 may not exist. t is string | undefined.',
    line: 21,
    flags: { ...strictOn, indexed: 'flip' },
    results: { ...strictErrs, indexed: err.indexed },
    strict: true,
    out: [...strictOut, T_U, E_T],
  },
  {
    title: 'exactOptionalPropertyTypes',
    caption:
      'Also outside strict. debug?: boolean now means "absent or a boolean". Writing debug: undefined explicitly is no longer the same as leaving it out.',
    line: 24,
    flags: { ...strictOn, indexed: 'on', exactOpt: 'flip' },
    results: { ...strictErrs, indexed: err.indexed, exactOpt: err.exactOpt },
    strict: true,
    out: [...strictOut, T_U, E_T, E_OPT],
  },
]
