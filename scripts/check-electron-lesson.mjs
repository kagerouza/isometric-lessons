/**
 * Re-run an Electron lesson's samples exactly as the page shows them, through check-electron.mjs.
 *
 *   node scripts/check-electron-lesson.mjs src/lessons/electron/<slug>
 *
 * Runs the `code` exported by steps.ts, then every quiz in quizzes.ts, and prints each output under the stated
 * answer.
 */
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const lesson = resolve(process.argv[2])
const dir = mkdtempSync(join(tmpdir(), 'electron-lesson-'))
const checker = join(import.meta.dirname, 'check-electron.mjs')
const extOf = () => ".js"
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
  const ext = undefined
  console.log(`== lesson code\n${run('lesson', code, ext)}`)
}

const mod = join(dir, 'quizzes.mjs')
writeFileSync(mod, readFileSync(join(lesson, 'quizzes.ts'), 'utf8'))
const { quizzes } = await import(pathToFileURL(mod).href)
quizzes.forEach((q, i) => {
  console.log(`== quiz ${i + 1}\nanswer: ${q.answer}\n${run(`q${i + 1}`, q.code, q.ext)}`)
})
rmSync(dir, { recursive: true, force: true })
