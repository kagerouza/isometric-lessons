/**
 * Re-run a CSS lesson's samples exactly as the page shows them, through check-css.mjs.
 *
 *   node scripts/check-css-lesson.mjs src/lessons/css/<slug>
 *
 * Runs the `code` exported by steps.ts (extra checker flags: a `// check-css: --trace` line in steps.ts),
 * then every quiz in quizzes.ts (flags: an optional `flags: ['--trace']` on the quiz), and prints each
 * output under the stated answer so they can be compared by eye.
 */
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const lesson = resolve(process.argv[2])
const dir = mkdtempSync(join(tmpdir(), 'css-lesson-'))
const checker = join(import.meta.dirname, 'check-css.mjs')
const run = (name, html, flags = []) => {
  const file = join(dir, `${name}.html`)
  writeFileSync(file, html)
  return execFileSync(process.execPath, [checker, file, ...flags], { encoding: 'utf8' }).trim()
}

const steps = readFileSync(join(lesson, 'steps.ts'), 'utf8')
const m = steps.match(/export const code = (`(?:\\[\s\S]|[^\\`])*`)/)
if (m) {
  const code = new Function(`return ${m[1]}`)()
  const flags = steps.match(/\/\/ check-css: (.+)/)?.[1].trim().split(/\s+/) ?? []
  console.log(`== lesson code ${flags.join(' ')}\n${run('lesson', code, flags)}`)
}

const mod = join(dir, 'quizzes.mjs')
writeFileSync(mod, readFileSync(join(lesson, 'quizzes.ts'), 'utf8'))
const { quizzes } = await import(pathToFileURL(mod).href)
quizzes.forEach((q, i) => {
  console.log(`== quiz ${i + 1}\nanswer: ${q.answer}\n${run(`q${i + 1}`, q.code, q.flags)}`)
})
rmSync(dir, { recursive: true, force: true })
