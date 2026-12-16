/**
 * Re-run a Vue lesson's samples exactly as the page shows them, through check-vue.mjs.
 *
 *   node scripts/check-vue-lesson.mjs src/lessons/vue/<slug>
 *
 * Runs the `code` exported by steps.ts, then every quiz in quizzes.ts, and prints each output under the stated
 * answer. Every sample runs with real Vue in jsdom.
 */
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const lesson = resolve(process.argv[2])
const dir = mkdtempSync(join(tmpdir(), 'vue-check-'))
const checker = join(import.meta.dirname, 'check-vue.mjs')
const run = (name, src) => {
  const file = join(dir, `${name}.js`)
  writeFileSync(file, src)
  try {
    return execFileSync(process.execPath, [checker, file], { encoding: 'utf8' }).trimEnd()
  } catch (e) {
    return `${e.stdout ?? ''}`.trim() + `\n(exit ${e.status})`
  }
}

const steps = readFileSync(join(lesson, 'steps.ts'), 'utf8')
const m = steps.match(/export const code = (`(?:\\[\s\S]|[^\\`])*`)/)
if (m) console.log(`== lesson code\n${run('lesson', new Function(`return ${m[1]}`)())}`)

const mod = join(dir, 'quizzes.mjs')
writeFileSync(mod, readFileSync(join(lesson, 'quizzes.ts'), 'utf8'))
const { quizzes } = await import(pathToFileURL(mod).href)
quizzes.forEach((q, i) => {
  console.log(`== quiz ${i + 1}\nanswer: ${q.answer}\n${run(`q${i + 1}`, q.code)}`)
})
rmSync(dir, { recursive: true, force: true })
