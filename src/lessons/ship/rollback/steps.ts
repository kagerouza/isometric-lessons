import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run on a real PostgreSQL 18 (`node scripts/check-pg-lesson.mjs src/lessons/ship/rollback`). Output copied verbatim;
 * identical over three runs. One pg client plays both versions: v1 and v2 are the queries each version sends, and
 * "rolling back" is switching which one the sample calls next. Migrations run as plain statements.
 */
export const code = `const { Client } = require('pg')
const db = new Client()
const q = (sql, args) => db.query(sql, args)
const v1 = {
  add: (n, t) => q('insert into users (name, theme)'
    + ' values ($1, $2)', [n, t]),
  list: () => q('select name, theme from users'),
}
const v2 = {
  add: (n, t) => q('insert into users (name, prefs)'
    + ' values ($1, $2)', [n, { theme: t }]),
  list: () => q(\`select name,
    prefs->>'theme' as theme from users\`),
}
const show = (who, list) => list().then(
  ({ rows }) => console.log(who, rows.map((u) =>
    \`\${u.name}:\${u.theme}\`).join(' ')),
  (e) => console.log(who, 'ERROR', e.message))

async function main() {
  await db.connect()
  await q(\`create table users
    (name text, theme text)\`)
  await v1.add('ana', 'dark')
  // Deploy v2: its migration moves theme to prefs.
  await q('alter table users add prefs jsonb')
  await q(\`update users
    set prefs = jsonb_build_object('theme', theme)\`)
  await q('alter table users drop theme')
  await v2.add('ben', 'light')
  // v2 has a bug: roll the code back to v1.
  await show('v1', v1.list)
  // Down migration: put the column back.
  await q('alter table users add theme text')
  await show('v1', v1.list)
  // ...and copy the data back into it.
  await q(\`update users
    set theme = prefs->>'theme'\`)
  await show('v1', v1.list)
  await v1.add('cy', 'dark')
  // Bug fixed: roll forward to v2 again.
  await show('v2', v2.list)
  await db.end()
}
main()`

/** One plate in the scene: a version, a statement, the schema or a stored row. */
export interface Plate {
  id: string
  label: string
  /** run: in flight now · data: running or stored · ok: readable, compatible · bad: failed or lost · off: idle */
  state: 'run' | 'data' | 'ok' | 'bad' | 'off'
}

export interface Step extends BaseStep {
  left: Plate[]
  mid: Plate[]
  right: Plate[]
}

const OUT = [
  'v1 ERROR column "theme" does not exist',
  'v1 ana:null ben:null',
  'v1 ana:dark ben:light',
  'v2 ana:dark ben:light cy:null',
]
const upTo = (n: number) => OUT.slice(0, n)

type S = Plate['state']
const p = (id: string, label: string, state: S = 'data'): Plate => ({ id, label, state })
const v1 = (state: S = 'data', label = 'v1') => p('a-v1', label, state)
const v2 = (state: S = 'data', label = 'v2') => p('a-v2', label, state)
const schema = (label: string, state: S = 'off') => p('t-schema', label, state)
const ana = (theme = 'dark', state: S = 'data') => p('t-ana', `ana: ${theme}`, state)
const ben = (theme = 'light', state: S = 'data') => p('t-ben', `ben: ${theme}`, state)
const cy = (theme = 'dark', state: S = 'data') => p('t-cy', `cy: ${theme}`, state)
const q = (id: string, label: string, state: S) => p(`q-${id}`, label, state)

export const steps: Step[] = [
  {
    title: 'v1 stores a theme',
    caption:
      'v1 keeps each user’s theme in a theme column. Ana picks dark. Here one pg client plays each version by sending the queries that version would send.',
    line: 24,
    left: [v1('run')],
    mid: [],
    right: [schema('cols: theme'), ana()],
    out: [],
  },
  {
    title: 'v2 ships with a migration',
    caption:
      'v2 keeps settings in a JSON prefs column. Its migration copies theme into prefs and drops theme. The migration runs first, then the new code goes out.',
    line: 29,
    left: [v1()],
    mid: [q('move', 'move to prefs', 'run')],
    right: [schema('cols: prefs', 'run'), ana()],
    out: [],
  },
  {
    title: 'v2 is live',
    caption:
      'Ben signs up under v2 and his theme is stored in prefs only. Everything works until someone finds a bug in v2.',
    line: 30,
    left: [v2('run')],
    mid: [q('ben', 'insert ben', 'ok')],
    right: [schema('cols: prefs'), ana(), ben()],
    out: [],
  },
  {
    title: 'Roll back the code',
    caption:
      'The reflex is to redeploy v1. That changes the code, not the database: v1 asks for theme, and the column is gone. The rollback is broken in a new way.',
    line: 32,
    left: [v1('bad', 'v1 (rollback)')],
    mid: [q('sel', 'select theme', 'bad')],
    right: [schema('cols: prefs'), ana(), ben()],
    out: upTo(1),
  },
  {
    title: 'The down migration',
    caption:
      'The down migration adds theme back, and v1 can run again. But a column added now is empty: every user’s theme reads as null. The schema came back; the data did not.',
    line: 35,
    left: [v1('data', 'v1 (rollback)')],
    mid: [q('add', 'add theme', 'run')],
    right: [schema('theme + prefs'), ana('null', 'bad'), ben('null', 'bad')],
    out: upTo(2),
  },
  {
    title: 'Copy the data back',
    caption:
      'Someone writes an update in the middle of the incident to copy prefs back into theme. It works here. Written and tested in a hurry, on production data, it is a second risky change.',
    line: 39,
    left: [v1('run', 'v1 (rollback)')],
    mid: [q('copy', 'copy prefs back', 'ok')],
    right: [schema('theme + prefs'), ana('dark', 'ok'), ben('light', 'ok')],
    out: upTo(3),
  },
  {
    title: 'v1 writes its own shape',
    caption:
      'While v1 is back, it keeps working the old way. Cy signs up, and her theme goes into theme only. prefs stays empty for her.',
    line: 40,
    left: [v1('run', 'v1 (rollback)')],
    mid: [q('cy', 'insert cy', 'ok')],
    right: [schema('theme + prefs'), ana(), ben(), cy('dark', 'run')],
    out: upTo(3),
  },
  {
    title: 'Roll forward, broken again',
    caption:
      'v2 is fixed and redeployed. It reads prefs, and Cy has none: her theme reads null. Every row written during the rollback is wrong for v2. Rollback is not undo; it is one more deploy.',
    line: 42,
    left: [v2('run', 'v2 (fixed)')],
    mid: [q('read', 'read prefs', 'bad')],
    right: [schema('theme + prefs'), ana(), ben(), cy('null', 'bad')],
    out: OUT,
  },
  {
    title: 'Make rollback boring',
    caption:
      'Ship v2 so that v1 still works: keep theme, write both, drop it in a later release. Let v2 fall back to theme when prefs is empty (quiz 1). Then rolling back is just a deploy.',
    line: 26,
    left: [v1('ok'), v2('ok')],
    mid: [],
    right: [schema('theme + prefs', 'ok'), ana('dark', 'ok'), ben('light', 'ok'), cy('dark', 'ok')],
    out: OUT,
  },
]
