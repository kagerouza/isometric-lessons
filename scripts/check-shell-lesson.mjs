/**
 * Re-run Shell course lessons' samples exactly as the page shows them, through check-shell.mjs.
 *
 *   node scripts/check-shell-lesson.mjs src/lessons/shell/<slug> [more lesson folders…] [--linux]
 *
 * Runs the `code` exported by steps.ts, then every quiz in quizzes.ts, and prints each output under the stated
 * answer. Without --linux they run in Git Bash here; with --linux every sample of every lesson given goes to
 * GitHub Actions Ubuntu in one workflow run (about 30–60 s), which is the output lessons must show.
 */
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { runLinux, runLocal, show } from './check-shell.mjs'

const linux = process.argv.includes('--linux')
const lessons = process.argv.slice(2).filter((a) => a !== '--linux').map((p) => resolve(p))
if (!lessons.length) {
  console.error('usage: node scripts/check-shell-lesson.mjs src/lessons/shell/<slug> [...] [--linux]')
  process.exit(1)
}

const dir = mkdtempSync(join(tmpdir(), 'shell-check-'))
const samples = {}
const answers = {}
for (const lesson of lessons) {
  const slug = basename(lesson)
  const steps = readFileSync(join(lesson, 'steps.ts'), 'utf8')
  const m = steps.match(/export const code = (`(?:\\[\s\S]|[^\\`])*`)/)
  if (m) samples[`${slug}/lesson`] = new Function(`return ${m[1]}`)()
  const mod = join(dir, `${slug}-quizzes.mjs`)
  writeFileSync(mod, readFileSync(join(lesson, 'quizzes.ts'), 'utf8'))
  const { quizzes } = await import(pathToFileURL(mod).href)
  quizzes.forEach((q, i) => {
    samples[`${slug}/quiz ${i + 1}`] = q.code
    answers[`${slug}/quiz ${i + 1}`] = q.answer
  })
}
rmSync(dir, { recursive: true, force: true })

const results = linux
  ? await runLinux(samples)
  : Object.fromEntries(Object.entries(samples).map(([k, s]) => [k, runLocal(s)]))
for (const [k, r] of Object.entries(results)) {
  const [slug, name] = k.split('/')
  const head = lessons.length > 1 ? `== ${slug} · ${name}` : `== ${name === 'lesson' ? 'lesson code' : name}`
  console.log(answers[k] !== undefined ? `${head}\nanswer: ${answers[k]}\n${show(r)}` : `${head}\n${show(r)}`)
}
