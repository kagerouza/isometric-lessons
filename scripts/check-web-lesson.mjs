/**
 * Re-run a web-platform lesson's samples exactly as the page shows them, through check-web.mjs.
 *
 *   node scripts/check-web-lesson.mjs src/lessons/web/<slug>
 *
 * Runs the `code` exported by steps.ts, then every quiz in quizzes.ts, and prints each output under the stated
 * answer. A sample that starts with `<` is HTML; anything else is JavaScript, saved as .mjs when a line starts with
 * import, export or await (top level), otherwise .js. A quiz may set `ext: '.mjs'` to force one; the lesson code may
 * say so with a `// check-web: .mjs` line in steps.ts.
 */
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const lesson = resolve(process.argv[2])
const dir = mkdtempSync(join(tmpdir(), 'web-lesson-'))
const checker = join(import.meta.dirname, 'check-web.mjs')
const extOf = (src) =>
  src.trimStart().startsWith('<') ? '.html' : /^(import|export|await)\s/m.test(src) ? '.mjs' : '.js'
const run = (name, src, ext = extOf(src)) => {
  const file = join(dir, `${name}${ext}`)
  writeFileSync(file, src)
  return execFileSync(process.execPath, [checker, file], { encoding: 'utf8' }).trim()
}

const steps = readFileSync(join(lesson, 'steps.ts'), 'utf8')
const m = steps.match(/export const code = (`(?:\\[\s\S]|[^\\`])*`)/)
if (m) {
  const code = new Function(`return ${m[1]}`)()
  const ext = steps.match(/\/\/ check-web: (\.\w+)/)?.[1]
  console.log(`== lesson code\n${run('lesson', code, ext)}`)
}

const mod = join(dir, 'quizzes.mjs')
writeFileSync(mod, readFileSync(join(lesson, 'quizzes.ts'), 'utf8'))
const { quizzes } = await import(pathToFileURL(mod).href)
quizzes.forEach((q, i) => {
  console.log(`== quiz ${i + 1}\nanswer: ${q.answer}\n${run(`q${i + 1}`, q.code, q.ext)}`)
})
rmSync(dir, { recursive: true, force: true })
