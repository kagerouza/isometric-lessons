import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Verified with TypeScript 5.8.3. Types and errors: scripts/check-ts.mjs (strict, --run for the
 * run · line; `// @erasableSyntaxOnly: true` for the last step). scan · / parse · / bind · lines come
 * from the TypeScript API (ts.createScanner, ts.createSourceFile, the checker's symbols and their
 * SymbolFlags). js · lines are copied from ts.transpileModule's output (target ES2022).
 */
export const code = `interface User {
  name: string;
  age: number;
}

enum Role {
  Admin,
  Guest,
}

const ann: User = { name: 'Ann', age: 31 };

function greet(u: User, role: Role): string {
  return \`\${u.name} (\${Role[role]})\`;
}

console.log(greet(ann, Role.Admin));
const bad: number = greet(ann, Role.Guest);`

/** 0 scanner + parser · 1 binder · 2 checker · 3 emitter */
export type Phase = 0 | 1 | 2 | 3

export type Piece = 'user' | 'role' | 'ann' | 'greet' | 'bad'

/** type: a node the compiler holds · focus: this line · ok: kept in the JS · error: diagnostic · erased: gone from the JS */
export type PieceState = 'type' | 'focus' | 'ok' | 'error' | 'erased'

export interface Step extends BaseStep {
  phase: Phase
  pieces: Record<Piece, PieceState>
}

const SCAN = 'scan · line 1 → InterfaceKeyword Identifier OpenBraceToken'
const PARSE_I = 'parse · InterfaceDeclaration › PropertySignature ×2'
const PARSE_E = 'parse · EnumDeclaration › EnumMember ×2'
const PARSE_N = 'parse · SourceFile › 6 statements'
const BIND_U = 'bind · User: Interface { name, age }'
const BIND_R = 'bind · Role: RegularEnum { Admin, Guest }'
const BIND_V = 'bind · ann, bad: BlockScopedVariable · greet: Function'
const ANN = 'line 11 · ann: User'
const GREET = 'line 13 · greet: (u: User, role: Role) => string'
const ERR = "line 18 · error TS2322: Type 'string' is not assignable to type 'number'."
const JS_ANN = "js · const ann = { name: 'Ann', age: 31 };"
const JS_ROLE1 = 'js · var Role;'
const JS_ROLE2 = 'js · Role[Role["Admin"] = 0] = "Admin";'
const JS_GREET = 'js · function greet(u, role) {'
const JS_BAD = 'js · const bad = greet(ann, Role.Guest);'
const RUN = 'run · Ann (Admin)'
const ERASABLE = "line 6 · error TS1294: This syntax is not allowed when 'erasableSyntaxOnly' is enabled."

const all = (s: PieceState): Record<Piece, PieceState> => ({ user: s, role: s, ann: s, greet: s, bad: s })
const front = [SCAN, PARSE_I, PARSE_E, PARSE_N]
const bound = [...front, BIND_U, BIND_R, BIND_V]
const checked = [...bound, ANN, GREET, ERR]
const emitted = { user: 'erased', role: 'ok', ann: 'ok', greet: 'ok', bad: 'ok' } satisfies Record<Piece, PieceState>

export const steps: Step[] = [
  {
    title: 'Scanner: text to tokens',
    caption:
      'The scanner reads the file character by character and cuts it into tokens: a keyword, a name, a brace. It knows nothing about meaning yet.',
    line: 1,
    phase: 0,
    pieces: { ...all('type'), user: 'focus' },
    out: [SCAN],
  },
  {
    title: 'Parser: tokens to a tree',
    caption: 'The parser groups tokens into an AST. interface User { … } becomes an InterfaceDeclaration node with two PropertySignature children.',
    line: 1,
    phase: 0,
    pieces: { ...all('type'), user: 'focus' },
    out: [SCAN, PARSE_I],
  },
  {
    title: 'One node per statement',
    caption: 'The enum becomes an EnumDeclaration, and the whole file a SourceFile with six statements. The parser only checks grammar; types mean nothing to it.',
    line: 6,
    phase: 0,
    pieces: { ...all('type'), role: 'focus' },
    out: front,
  },
  {
    title: 'Binder: names to symbols',
    caption: 'The binder walks the tree and creates a symbol for every declared name. User is an Interface symbol: it lives only in the type space.',
    line: 1,
    phase: 1,
    pieces: { ...all('type'), user: 'focus' },
    out: [...front, BIND_U],
  },
  {
    title: 'An enum is two things',
    caption:
      'Role is a RegularEnum symbol: a type you can annotate with, and a value that exists at runtime. ann, greet and bad get value symbols.',
    line: 6,
    phase: 1,
    pieces: { ...all('type'), role: 'focus' },
    out: bound,
  },
  {
    title: 'Checker: types for every node',
    caption: 'The checker resolves User through its symbol and checks the object literal against it. Both properties match: ann is a User.',
    line: 11,
    phase: 2,
    pieces: { ...all('type'), ann: 'focus' },
    out: [...bound, ANN],
  },
  {
    title: 'A function\'s type',
    caption: 'greet\'s parameters and return type come from its annotations. The template literal is a string, so the declared return type holds.',
    line: 13,
    phase: 2,
    pieces: { ...all('type'), greet: 'focus' },
    out: [...bound, ANN, GREET],
  },
  {
    title: 'A diagnostic',
    caption: 'greet returns a string and bad wants a number. The checker reports TS2322. This is the only phase that produces type errors.',
    line: 18,
    phase: 2,
    pieces: { ...all('type'), bad: 'error' },
    out: checked,
  },
  {
    title: 'Emitter: types erased',
    caption:
      'The emitter writes JavaScript. interface User produces nothing at all, and : User after ann is simply dropped.',
    line: 11,
    phase: 3,
    pieces: { ...emitted, role: 'type', greet: 'type', bad: 'type', ann: 'focus' },
    out: [...checked, JS_ANN],
  },
  {
    title: 'The enum stays',
    caption:
      'An enum is not just a type, so it can\'t be erased. It turns into a real object, filled in both directions: Role.Admin is 0 and Role[0] is "Admin".',
    line: 6,
    phase: 3,
    pieces: { ...emitted, greet: 'type', bad: 'type', role: 'focus' },
    out: [...checked, JS_ANN, JS_ROLE1, JS_ROLE2],
  },
  {
    title: 'Annotations vanish',
    caption: 'greet keeps its body and loses every annotation. What remains is the JavaScript you would have written by hand.',
    line: 13,
    phase: 3,
    pieces: { ...emitted, bad: 'type', greet: 'focus' },
    out: [...checked, JS_ANN, JS_ROLE1, JS_ROLE2, JS_GREET],
  },
  {
    title: 'Errors don\'t stop emit',
    caption: 'The line with the error is emitted too. By default tsc writes the JavaScript anyway; set noEmitOnError to refuse.',
    line: 18,
    phase: 3,
    pieces: { ...emitted, bad: 'focus' },
    out: [...checked, JS_ANN, JS_ROLE1, JS_ROLE2, JS_GREET, JS_BAD],
  },
  {
    title: 'Run it',
    caption: 'Node runs the emitted file. The enum object exists, so Role[role] finds the name "Admin".',
    line: 17,
    phase: 3,
    pieces: emitted,
    out: [...checked, JS_ANN, JS_ROLE1, JS_ROLE2, JS_GREET, JS_BAD, RUN],
  },
  {
    title: 'erasableSyntaxOnly',
    caption:
      'Node can run .ts files by stripping types without tsc, but only syntax that erases. This TypeScript 5.8 flag reports anything that needs generated code, like this enum.',
    line: 6,
    phase: 3,
    pieces: { ...emitted, role: 'error' },
    out: [...checked, JS_ANN, JS_ROLE1, JS_ROLE2, JS_GREET, JS_BAD, RUN, ERASABLE],
  },
]
