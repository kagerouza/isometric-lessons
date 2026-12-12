import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run on PostgreSQL 18 with node-postgres 8 (`node scripts/check-pg-lesson.mjs src/lessons/sec/sql-injection`, which
 * runs it in a fresh database). Output copied verbatim; identical over repeated runs. node-postgres sends a query with
 * values through the extended protocol (Parse, then Bind with the values), so a parameter never reaches the parser.
 */
export const code = `const { Client } = require('pg')
const db = new Client()
const q = (text, v) => db.query(text, v)

// What the endpoint receives as ?name=
const inputs = ['ana', "x' or true --",
  "x' union select token from keys --"]

// 1. Input glued into the SQL text.
async function search(name) {
  const r = await q(\`select name from users
    where name = '\${name}' and public\`)
  return r.rows.map((row) => row.name)
}

// 2. Input sent as a parameter, apart from the SQL.
async function searchSafe(name) {
  const r = await q(\`select name from users
    where name = $1 and public\`, [name])
  return r.rows.map((row) => row.name)
}

async function main() {
  await db.connect()
  await q(\`create table users
    (name text, public bool)\`)
  await q(\`insert into users values
    ('ana', true), ('ben', false)\`)
  await q('create table keys (token text)')
  await q("insert into keys values ('sk_live_42')")

  for (const name of inputs)
    console.log('glued:', await search(name))
  for (const name of inputs)
    console.log('param:', await searchSafe(name))
  await db.end()
}
main()`

/**
 * One piece of the WHERE clause as PostgreSQL parses it. code: SQL the developer wrote · data: a string value ·
 * inject: input that became SQL · dead: commented out, never runs.
 */
export interface Token {
  kind: 'code' | 'data' | 'inject' | 'dead'
  label: string
}

/** A row in the database: at rest, returned as intended, or leaked. */
export interface Row {
  id: string
  label: string
  state: 'rest' | 'ok' | 'leak'
}

export interface Step extends BaseStep {
  /** What arrived as ?name=, shown on the request pad. */
  input?: string
  mode: 'glued' | 'param'
  /** The WHERE clause the database parsed this step. */
  where: Token[]
  /** The value sent apart from the SQL (parameter mode only). */
  value?: string
  users: Row[]
  keys: Row[]
}

const users = (ana: Row['state'] = 'rest', ben: Row['state'] = 'rest'): Row[] => [
  { id: 'ana', label: 'ana · public', state: ana },
  { id: 'ben', label: 'ben · private', state: ben },
]
const keys = (s: Row['state'] = 'rest'): Row[] => [{ id: 'k1', label: 'sk_live_42', state: s }]

const OR = "x' or true --"
const UNION = "x' union…"
const G1 = "glued: [ 'ana' ]"
const G2 = "glued: [ 'ana', 'ben' ]"
const G3 = "glued: [ 'sk_live_42' ]"
const GLUED = [G1, G2, G3]
const PARAM_WHERE: Token[] = [
  { kind: 'code', label: 'name = $1' },
  { kind: 'code', label: 'and public' },
]

export const steps: Step[] = [
  {
    title: 'A search endpoint',
    caption:
      'Two tables: users, where ben is private, and keys, which holds an API token. The search should only ever return public users whose name matches.',
    line: 30,
    mode: 'glued',
    where: [],
    users: users(),
    keys: keys(),
    out: [],
  },
  {
    title: 'An ordinary search',
    caption:
      'search() pastes the input into the SQL text between two quotes. With ana the text reads as intended: a column, a string value, and the public check.',
    line: 12,
    input: 'ana',
    mode: 'glued',
    where: [
      { kind: 'code', label: 'name =' },
      { kind: 'data', label: "'ana'" },
      { kind: 'code', label: 'and public' },
    ],
    users: users(),
    keys: keys(),
    out: [],
  },
  {
    title: 'One row, as designed',
    caption: 'ana is public and matches, so the result is [ana]. Every test with a normal name passes.',
    line: 33,
    input: 'ana',
    mode: 'glued',
    where: [
      { kind: 'code', label: 'name =' },
      { kind: 'data', label: "'ana'" },
      { kind: 'code', label: 'and public' },
    ],
    users: users('ok'),
    keys: keys(),
    out: [G1],
  },
  {
    title: 'A quote ends the string',
    caption:
      "The input x' or true -- starts with a value, then its quote closes the string early. What follows is no longer data: or true is SQL, and -- comments out the public check.",
    line: 12,
    input: OR,
    mode: 'glued',
    where: [
      { kind: 'code', label: 'name =' },
      { kind: 'data', label: "'x'" },
      { kind: 'inject', label: 'or true' },
      { kind: 'dead', label: '-- and public' },
    ],
    users: users(),
    keys: keys(),
    out: [G1],
  },
  {
    title: 'Every row matches',
    caption:
      'The condition is now name = x or true, which is true for every row, and nothing checks public any more. ben, the private user, comes back.',
    line: 33,
    input: OR,
    mode: 'glued',
    where: [
      { kind: 'code', label: 'name =' },
      { kind: 'data', label: "'x'" },
      { kind: 'inject', label: 'or true' },
      { kind: 'dead', label: '-- and public' },
    ],
    users: users('ok', 'leak'),
    keys: keys(),
    out: [G1, G2],
  },
  {
    title: 'A second query, glued on',
    caption:
      'UNION adds the rows of another SELECT to the result, so the attacker can read any table the app can. The first half matches nothing; the second half reads keys.',
    line: 12,
    input: UNION,
    mode: 'glued',
    where: [
      { kind: 'code', label: 'name =' },
      { kind: 'data', label: "'x'" },
      { kind: 'inject', label: 'union select' },
      { kind: 'inject', label: 'token from keys' },
      { kind: 'dead', label: '-- and public' },
    ],
    users: users(),
    keys: keys(),
    out: [G1, G2],
  },
  {
    title: 'The API key leaks',
    caption:
      'The token comes back in the name column. The endpoint never meant to touch keys; the database did what the text said. Escaping by hand has holes; the quiz shows one.',
    line: 33,
    input: UNION,
    mode: 'glued',
    where: [
      { kind: 'code', label: 'name =' },
      { kind: 'data', label: "'x'" },
      { kind: 'inject', label: 'union select' },
      { kind: 'inject', label: 'token from keys' },
      { kind: 'dead', label: '-- and public' },
    ],
    users: users(),
    keys: keys('leak'),
    out: GLUED,
  },
  {
    title: 'A parameter',
    caption:
      'searchSafe() writes $1 where the value goes and passes the input in an array. The SQL is parsed first, with a hole of type text; the value travels separately and fills it.',
    line: 19,
    input: 'ana',
    mode: 'param',
    where: PARAM_WHERE,
    value: 'ana',
    users: users('ok'),
    keys: keys(),
    out: [...GLUED, "param: [ 'ana' ]"],
  },
  {
    title: 'The quote is just a character',
    caption:
      "The same x' or true -- is now one string value. No user is called that, so nothing matches. Its quote never meets the parser, so it cannot end anything.",
    line: 35,
    input: OR,
    mode: 'param',
    where: PARAM_WHERE,
    value: OR,
    users: users(),
    keys: keys(),
    out: [...GLUED, "param: [ 'ana' ]", 'param: []'],
  },
  {
    title: 'UNION is just text too',
    caption:
      'The UNION input is also compared as a name and matches nothing. The shape of the query was fixed before the value arrived, so no value can change it.',
    line: 35,
    input: UNION,
    mode: 'param',
    where: PARAM_WHERE,
    value: UNION,
    users: users(),
    keys: keys(),
    out: [...GLUED, "param: [ 'ana' ]", 'param: []', 'param: []'],
  },
  {
    title: 'Values in parameters, always',
    caption:
      'Every value goes in as $1, $2…, never in a template string. Names of columns and tables cannot be parameters: pick them from a fixed list. The quizzes show both.',
    line: 19,
    mode: 'param',
    where: PARAM_WHERE,
    users: users(),
    keys: keys(),
    out: [...GLUED, "param: [ 'ana' ]", 'param: []', 'param: []'],
  },
]
