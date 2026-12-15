/**
 * Run Shell course samples (bash scripts) and print what a lesson may show.
 *
 *   node scripts/check-shell.mjs a.sh [b.sh …]           Git Bash on this machine (fast, for drafting)
 *   node scripts/check-shell.mjs a.sh [b.sh …] --linux   real Ubuntu on GitHub Actions (the output lessons show)
 *
 * Each script runs with bash in a fresh, empty temporary folder (its own HOME, LANG C.UTF-8, TZ UTC, a short
 * PATH, no profile or rc files), stdout and stderr merged in order, 30 s limit. The folder prints as `~` and its
 * parent as `<tmp>`; the script itself is `script.sh` (`script.sh: line 3: …`), its line numbers those of the sample. The exit status is printed only when it isn't 0, as `(exit N)`.
 *
 * --linux sends every script in one run of .github/workflows/check-shell.yml (needs `gh` signed in and the
 * workflow on the default branch) and waits for it: about 30–60 s however many scripts you pass.
 * Git Bash differs from Linux for chmod, ln -s, signals and CRLF: lessons must show --linux output.
 * With several files, each output is printed under `== <file name>`.
 */
import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, join, resolve } from 'node:path'
import { gzipSync } from 'node:zlib'

export function normalise(out, root) {
  const r = root.replace(/\\/g, '/')
  const spellings = new Set([r, root, r.replace(/^([A-Za-z]):/, (_, d) => `/${d.toLowerCase()}`)])
  let s = out.replace(/\r\n/g, '\n')
  for (const p of spellings) s = s.split(`${p}/w`).join('~').split(p).join('<tmp>')
  // Git Bash also shows the folder as /tmp/shell-lesson-…
  s = s.replace(/[^\s'"=:]*shell-lesson-[A-Za-z0-9]+[\\/]w(?![\w-])/g, '~').replace(/[^\s'"=:]*shell-lesson-[A-Za-z0-9]+/g, '<tmp>')
  return s.split('<tmp>/script.sh').join('script.sh').trimEnd()
}

export function runLocal(script) {
  const bash = ['C:/Program Files/Git/bin/bash.exe', '/usr/bin/bash'].find((p) => existsSync(p)) ?? 'bash'
  const root = mkdtempSync(join(tmpdir(), 'shell-lesson-'))
  const home = join(root, 'home')
  const work = join(root, 'w')
  mkdirSync(home)
  mkdirSync(work)
  writeFileSync(join(root, 'script.sh'), `exec 2>&1; ${script.replace(/\r\n/g, '\n')}\n`)
  const r = spawnSync(bash, ['--noprofile', '--norc', join(root, 'script.sh').replace(/\\/g, '/')], {
    cwd: work,
    env: {
      PATH: process.env.PATH,
      SYSTEMROOT: process.env.SYSTEMROOT,
      TEMP: process.env.TEMP,
      TMP: process.env.TMP,
      HOME: home,
      USER: 'ana',
      LANG: 'C.UTF-8',
      LC_ALL: 'C.UTF-8',
      TZ: 'UTC',
      TERM: 'dumb',
    },
    encoding: 'utf8',
    timeout: 30000,
  })
  let out = `${r.stdout ?? ''}${r.stderr ?? ''}`
  if (r.error) out += `\n(${r.error.code === 'ETIMEDOUT' ? 'timed out after 30 s' : r.error.message})`
  const res = { out: normalise(out, root), code: r.status }
  rmSync(root, { recursive: true, force: true, maxRetries: 3 })
  return res
}

const gh = (args) => execFileSync('gh', args, { encoding: 'utf8', maxBuffer: 64 << 20 }).trim()
const pause = (ms) => new Promise((ok) => setTimeout(ok, ms))

/** Run { name: script } on GitHub Actions Ubuntu; resolves to { name: { out, code } }. */
export async function runLinux(samples) {
  const payload = gzipSync(Buffer.from(JSON.stringify(samples))).toString('base64')
  if (payload.length > 60000) throw new Error(`payload too big (${payload.length} chars): pass fewer scripts`)
  const id = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
  gh(['workflow', 'run', 'check-shell.yml', '-f', `id=${id}`, '-f', `payload=${payload}`])
  let run
  for (let i = 0; i < 60 && !run; i++) {
    await pause(2000)
    const list = JSON.parse(gh(['run', 'list', '--workflow', 'check-shell.yml', '--limit', '20', '--json', 'databaseId,displayTitle']))
    run = list.find((r) => r.displayTitle === `shell check ${id}`)
  }
  if (!run) throw new Error('the workflow run never appeared')
  for (;;) {
    const v = JSON.parse(gh(['run', 'view', String(run.databaseId), '--json', 'status,conclusion']))
    if (v.status === 'completed') {
      if (v.conclusion !== 'success') throw new Error(`workflow run ${run.databaseId} ended: ${v.conclusion}`)
      break
    }
    await pause(4000)
  }
  const dir = mkdtempSync(join(tmpdir(), 'shell-result-'))
  gh(['run', 'download', String(run.databaseId), '-n', 'result', '-D', dir])
  const raw = JSON.parse(readFileSync(join(dir, 'result.json'), 'utf8'))
  rmSync(dir, { recursive: true, force: true })
  return Object.fromEntries(Object.entries(raw).map(([k, v]) => [k, { out: normalise(v.out, v.root), code: v.code }]))
}

export const show = ({ out, code }) => (code === 0 || code === null ? out : `${out}\n(exit ${code})`.trimStart())

if (import.meta.url === `file:///${resolve(process.argv[1]).replace(/\\/g, '/')}`) {
  const linux = process.argv.includes('--linux')
  const files = process.argv.slice(2).filter((a) => a !== '--linux')
  if (!files.length) {
    console.error('usage: node scripts/check-shell.mjs <a.sh> [b.sh …] [--linux]')
    process.exit(1)
  }
  const samples = Object.fromEntries(files.map((f) => [basename(f), readFileSync(resolve(f), 'utf8').replace(/\r\n/g, '\n')]))
  const results = linux
    ? await runLinux(samples)
    : Object.fromEntries(Object.entries(samples).map(([k, s]) => [k, runLocal(s)]))
  for (const [k, r] of Object.entries(results)) {
    if (files.length > 1) console.log(`== ${k}`)
    console.log(show(r))
  }
}
