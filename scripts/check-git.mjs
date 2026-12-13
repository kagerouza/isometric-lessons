/**
 * Run a Git lesson sample (a bash script) for real and print what a lesson may show.
 *
 *   node scripts/check-git.mjs sample.sh
 *
 * The script runs with Git Bash in a fresh, empty temporary folder, with every outside setting shut out:
 *   - its own HOME and global config (user Ana <ana@example.com>, init.defaultBranch main, core.autocrlf false,
 *     color off, no advice, no pager), no system config, no hooks or credential helpers from the machine;
 *   - a fake clock: every `git` call first moves the author and committer date on by one minute from
 *     2026-01-01 00:00 UTC, so commit hashes come out the same on every run;
 *   - `as <Name> <command…>` runs one command as someone else (Name <name@example.com>).
 * stdout and stderr are merged in order. Every git line that starts at column 0 (`git …`, `as Name git …`) is
 * echoed first as `$ git …`, and so are column-0 lines starting with cat, ls, find, printf, echo, sha1sum, wc,
 * grep, head, tail, diff, du, pwd or sort unless they only write a file (`echo hi > a.txt` stays quiet), so the
 * output reads like a terminal. Indented lines (loop and function bodies) are never echoed; don't use heredocs. The temporary folder's
 * path is replaced with `~`, and sibling folders print as `../name`. Folders the script makes (a bare "origin", a teammate's clone) live under it too.
 * A failing command doesn't stop the script; its exit status isn't printed unless the script prints it.
 * 30 s limit.
 */
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

const file = process.argv[2]
if (!file) {
  console.error('usage: node scripts/check-git.mjs <sample.sh>')
  process.exit(1)
}
const src = readFileSync(resolve(file), 'utf8').replace(/\r\n/g, '\n')

const bash = ['C:/Program Files/Git/bin/bash.exe', '/usr/bin/bash'].find((p) => existsSync(p)) ?? 'bash'
const root = mkdtempSync(join(tmpdir(), 'git-lesson-'))
const home = join(root, 'home')
const work = join(root, 'w')
mkdirSync(home)
mkdirSync(work)
writeFileSync(
  join(home, '.gitconfig'),
  [
    '[user]',
    '\tname = Ana',
    '\temail = ana@example.com',
    '[init]',
    '\tdefaultBranch = main',
    '[core]',
    '\tautocrlf = false',
    '\tpager = cat',
    '\tfsmonitor = false',
    '[color]',
    '\tui = never',
    '[advice]',
    '\tdetachedHead = false',
    '\tstatusHints = false',
    '\tresolveConflict = false',
    '\tskippedCherryPicks = false',
    '\tpushUpdateRejected = false',
    '\tmergeConflict = false',
    '[pull]',
    '\trebase = false',
    '[gc]',
    '\tauto = 0',
    // Reflog entries carry the fake date, so gc would think they are months old and expire them at once.
    '\treflogExpire = never',
    '\treflogExpireUnreachable = never',
    '[maintenance]',
    '\tauto = false',
    '[credential]',
    '\thelper =',
    '',
  ].join('\n'),
)

// Echo column-0 git lines: `__show N` prints the Nth original line, kept in a side file so quoting can't break.
const SHOWN = /^(as \w+ )?(git|cat|ls|find|printf|echo|sha1sum|wc|grep|head|tail|diff|du|pwd|sort)(\s|$)/
const REDIRECTED = /^(?!(as \w+ )?git\s).*[^2&]>>?\s*[^\s&|]+\s*$/ // writes a file and prints nothing
const shown = []
const body = src
  .split('\n')
  .map((line) => {
    if (!SHOWN.test(line) || REDIRECTED.test(line)) return line
    shown.push(line.replace(/\s+#.*$/, ''))
    return `__show ${shown.length - 1}\n${line}`
  })
  .join('\n')
writeFileSync(join(root, 'shown.txt'), shown.join('\n') + '\n')
writeFileSync(
  join(root, 'prelude.sh'),
  [
    'exec 2>&1',
    'mapfile -t __lines < "$__ROOT/shown.txt"',
    '__show() { printf "$ %s\\n" "${__lines[$1]}"; }',
    '__t=1767225600',
    'git() {',
    '  __t=$((__t + 60))',
    '  GIT_AUTHOR_DATE="@$__t +0000" GIT_COMMITTER_DATE="@$__t +0000" command git "$@"',
    '}',
    'as() {',
    '  local n=$1; shift',
    '  local e="$(printf %s "$n" | tr A-Z a-z)@example.com"',
    '  GIT_AUTHOR_NAME=$n GIT_COMMITTER_NAME=$n GIT_AUTHOR_EMAIL=$e GIT_COMMITTER_EMAIL=$e "$@"',
    '}',
    '',
  ].join('\n'),
)
writeFileSync(join(root, 'sample.sh'), `source "$__ROOT/prelude.sh"\n${body}\n`)

const env = {
  PATH: process.env.PATH,
  SYSTEMROOT: process.env.SYSTEMROOT,
  TEMP: process.env.TEMP,
  TMP: process.env.TMP,
  HOME: home,
  USERPROFILE: home,
  GIT_CONFIG_NOSYSTEM: '1',
  GIT_CONFIG_GLOBAL: join(home, '.gitconfig'),
  GIT_TERMINAL_PROMPT: '0',
  GIT_EDITOR: 'true',
  GIT_SEQUENCE_EDITOR: 'true',
  GIT_MERGE_AUTOEDIT: 'no',
  LANG: 'C',
  LC_ALL: 'C',
  TZ: 'UTC',
  __ROOT: root.replace(/\\/g, '/'),
}
const r = spawnSync(bash, ['--noprofile', '--norc', join(root, 'sample.sh').replace(/\\/g, '/')], {
  cwd: work,
  env,
  encoding: 'utf8',
  timeout: 30000,
})

// Hide where the run happened: every spelling of the temporary folder (C:\…, C:/…, /c/…, /tmp/…) becomes ~.
const out0 = `${r.stdout ?? ''}${r.stderr ?? ''}`.replace(/\r\n/g, '\n')
const T = String.raw`[^\s'"]*git-lesson-[A-Za-z0-9]+[\\/]`
let out = out0
  .replace(new RegExp(T + String.raw`w[\\/]\.\.[\\/]`, 'g'), '../') // a sibling folder seen from the repo
  .replace(new RegExp(T + String.raw`w(?![\w-])`, 'g'), '~') // the repo itself
  .replace(new RegExp(T, 'g'), '../') // other sibling folders (origin, a teammate's clone)
if (r.error) out += `\n(${r.error.code === 'ETIMEDOUT' ? 'timed out after 30 s' : r.error.message})`
process.stdout.write(out.trimEnd() + '\n')
rmSync(root, { recursive: true, force: true, maxRetries: 3 })
