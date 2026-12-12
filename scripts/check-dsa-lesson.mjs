/**
 * Re-run an algorithms lesson's samples exactly as the page shows them, in real Node.
 *
 *   node scripts/check-dsa-lesson.mjs src/lessons/dsa/<slug>
 *
 * Runs the `code` exported by steps.ts, then every quiz in quizzes.ts, each as its own CommonJS file, and
 * prints each output (stdout, then stderr lines prefixed `stderr · `) under the stated answer so they can be
 * compared by eye. A sample that throws still prints what it wrote before the error.
 */
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const lesson = resolve(process.argv[2])
const dir = mkdtempSync(join(tmpdir(), 'dsa-lesson-'))
const run = (name, js) => {
  const file = join(dir, `${name}.js`)
  writeFileSync(file, js)
  const r = spawnSync(process.execPath, [file], { encoding: 'utf8', cwd: dir, timeout: 20000 })
  const err = r.stderr.trim()
  return [r.stdout.trimEnd(), err && err.split('\n').map((l) => `stderr · ${l}`).join('\n')].filter(Boolean).join('\n')
}

const steps = readFileSync(join(lesson, 'steps.ts'), 'utf8')
const m = steps.match(/export const code = (`(?:\\[\s\S]|[^\\`])*`)/)
if (m) {
  const code = new Function(`return ${m[1]}`)()
  console.log(`== lesson code\n${run('lesson', code)}`)
}

const mod = join(dir, 'quizzes.mjs')
writeFileSync(mod, readFileSync(join(lesson, 'quizzes.ts'), 'utf8'))
const { quizzes } = await import(pathToFileURL(mod).href)
quizzes.forEach((q, i) => {
  console.log(`== quiz ${i + 1}\nanswer: ${q.answer}\n${run(`q${i + 1}`, q.code)}`)
})
rmSync(dir, { recursive: true, force: true })
