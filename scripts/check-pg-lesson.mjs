/**
 * Re-run a PostgreSQL lesson's samples exactly as the page shows them, through check-pg.mjs.
 *
 *   node scripts/check-pg-lesson.mjs src/lessons/pg/<slug>
 *
 * Runs the `code` exported by steps.ts, then every quiz in quizzes.ts, and prints each output under the stated
 * answer. A sample whose first line is SQL (a `--` comment, a psql `\` command or an SQL keyword) is saved as .sql;
 * anything else is JavaScript, saved as .mjs when a line starts with import, export or await, otherwise .js.
 * A quiz may set `ext`; the lesson code may say so with a `// check-pg: .mjs` line in steps.ts.
 */
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const lesson = resolve(process.argv[2])
const dir = mkdtempSync(join(tmpdir(), 'pg-lesson-'))
const checker = join(import.meta.dirname, 'check-pg.mjs')
const SQL =
  /^\s*(--|\\|(select|create|insert|update|delete|begin|start|commit|rollback|explain|analyze|vacuum|set|with|drop|alter|values|table|show|lock|prepare|reset)\b)/i
const extOf = (src) => (SQL.test(src) ? '.sql' : /^(import|export|await)\s/m.test(src) ? '.mjs' : '.js')
const run = (name, src, ext = extOf(src)) => {
  const file = join(dir, `${name}${ext}`)
  writeFileSync(file, src)
  try {
    // Keep leading spaces: psql right-aligns its first header line.
    return execFileSync(process.execPath, [checker, file], { encoding: 'utf8' }).replace(/^\n+/, '').trimEnd()
  } catch (e) {
    return `${e.stdout ?? ''}`.trim() + `\n(exit ${e.status})`
  }
}

const steps = readFileSync(join(lesson, 'steps.ts'), 'utf8')
const m = steps.match(/export const code = (`(?:\\[\s\S]|[^\\`])*`)/)
if (m) {
  const code = new Function(`return ${m[1]}`)()
  const ext = steps.match(/\/\/ check-pg: (\.\w+)/)?.[1]
  console.log(`== lesson code\n${run('lesson', code, ext)}`)
}

const mod = join(dir, 'quizzes.mjs')
writeFileSync(mod, readFileSync(join(lesson, 'quizzes.ts'), 'utf8'))
const { quizzes } = await import(pathToFileURL(mod).href)
quizzes.forEach((q, i) => {
  console.log(`== quiz ${i + 1}\nanswer: ${q.answer}\n${run(`q${i + 1}`, q.code, q.ext)}`)
})
rmSync(dir, { recursive: true, force: true })
