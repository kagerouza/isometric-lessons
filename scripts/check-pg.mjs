/**
 * Run a PostgreSQL sample for real, in a fresh throwaway database, and print what a lesson may show.
 *
 *   node scripts/check-pg.mjs sample.sql|sample.js|sample.mjs
 *
 * Connection: the usual libpq variables (PGHOST, PGPORT, PGUSER, PGPASSWORD), defaulting to localhost:5499 as user
 * `lessons` (a disposable server: never point this at a database you care about, although it only ever touches the
 * database it creates). Each run creates `check_<random>`, runs the sample against it, then drops it.
 *
 *   - sample.sql  runs through psql (-X -q, no pager, errors don't stop the script). stdout and stderr are merged in
 *                 order; the `psql:<file>:<line>: ` prefix is removed, so errors print as `ERROR:  …`.
 *                 Set PSQL=<path> if psql is not on PATH (on Windows the PostgreSQL install folder is searched).
 *   - sample.js / .mjs  runs in Node with PGDATABASE set, so `new Client()` / `new Pool()` from `pg` need no config.
 *                 It is copied under node_modules/.cache so `pg` resolves. stdout as is, stderr as `stderr · …`.
 *                 The script must close its clients and exit on its own (30 s limit).
 *                 A sample that uses node:test runs with scripts/test-reporter.mjs (✔ / ✖ lines and a pass/fail
 *                 count, no timings); failing tests are what such a sample shows, so they don't fail the check.
 *
 * Keep output stable: EXPLAIN (ANALYZE, COSTS OFF, TIMING OFF, SUMMARY OFF), ANALYZE tables after loading them, and
 * setseed() before random().
 */
import { spawnSync } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync } from 'node:fs'
import { basename, extname, join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import pg from 'pg'

const file = process.argv[2]
if (!file) {
  console.error('usage: node scripts/check-pg.mjs <sample.sql|sample.js|sample.mjs>')
  process.exit(1)
}
const path = resolve(file)
const env = {
  ...process.env,
  PGHOST: process.env.PGHOST ?? 'localhost',
  PGPORT: process.env.PGPORT ?? '5499',
  PGUSER: process.env.PGUSER ?? 'lessons',
}
const conn = { host: env.PGHOST, port: Number(env.PGPORT), user: env.PGUSER, password: env.PGPASSWORD }
const db = `check_${Math.random().toString(36).slice(2, 10)}`

const admin = new pg.Client({ ...conn, database: 'postgres' })
await admin.connect()
await admin.query(`create database ${db}`)

const psqlPath = () => {
  if (process.env.PSQL) return process.env.PSQL
  if (process.platform === 'win32') {
    const root = 'C:/Program Files/PostgreSQL'
    const versions = existsSync(root) ? readdirSync(root).sort((a, b) => Number(b) - Number(a)) : []
    for (const v of versions) if (existsSync(`${root}/${v}/bin/psql.exe`)) return `${root}/${v}/bin/psql.exe`
  }
  return 'psql'
}

let output = ''
let status = 0
try {
  if (extname(path) === '.sql') {
    // One shell command so stderr (errors, notices) interleaves with stdout in the order psql wrote it.
    const cmd = `"${psqlPath()}" -X -q -P pager=off -f "${path}" 2>&1`
    const r = spawnSync(cmd, { shell: true, encoding: 'utf8', env: { ...env, PGDATABASE: db }, timeout: 30000 })
    output = r.stdout.replace(/^psql:[^\n]*?:\d+: /gm, '')
    status = r.status ?? 1
  } else {
    const dir = resolve(import.meta.dirname, '..', 'node_modules', '.cache', 'check-pg', db)
    mkdirSync(dir, { recursive: true })
    const copy = join(dir, basename(path))
    copyFileSync(path, copy)
    const usesTest = /['"]node:test['"]/.test(readFileSync(path, 'utf8'))
    const reporter = join(import.meta.dirname, 'test-reporter.mjs')
    const args = usesTest ? [`--test-reporter=${pathToFileURL(reporter).href}`, copy] : [copy]
    const r = spawnSync(process.execPath, args, {
      encoding: 'utf8',
      cwd: dir,
      env: { ...env, PGDATABASE: db },
      timeout: 30000,
    })
    output = r.stdout + (r.stderr ? r.stderr.trimEnd().split('\n').map((l) => `stderr · ${l}`).join('\n') + '\n' : '')
    if (r.error) output += `error · ${r.error.message}\n`
    status = usesTest && r.status === 1 && !r.error ? 0 : (r.status ?? 1)
    rmSync(dir, { recursive: true, force: true })
  }
} finally {
  await admin.query(`drop database if exists ${db} with (force)`)
  await admin.end()
}
process.stdout.write(output.replace(/\r\n/g, '\n').replace(/\s+$/, '') + '\n')
process.exitCode = status
