import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real git (`node scripts/check-git-lesson.mjs src/lessons/git/branches-are-files`): a fresh temporary repo,
 * fixed name and clock, so every id is the same on every run. Output copied verbatim; identical over three runs.
 * The last switch runs without -q so git's own warning about the left-behind commit shows.
 */
export const code = `git init -q
echo 'v1' > app.txt
git add app.txt
git commit -q -m "one"

# HEAD names a branch; the branch names a commit.
cat .git/HEAD
cat .git/refs/heads/main | cut -c1-7

# A new branch is one new file with the same id.
git branch fix
ls .git/refs/heads
cat .git/refs/heads/fix | cut -c1-7

# Commit: only the branch HEAD names moves.
echo 'v2' > app.txt
git commit -q -am "two"
git log --oneline --all --decorate

# Switch: HEAD now names fix.
git switch -q fix
cat .git/HEAD

# Detached: HEAD holds an id, not a branch.
git switch -q --detach main
cat .git/HEAD | cut -c1-7
echo 'v3' > app.txt
git commit -q -am "three"
git log --oneline --all --decorate

# Leave, and no branch names "three".
git switch main
git log --oneline --all`

const OUT = [
  '$ git init -q',
  '$ git add app.txt',
  '$ git commit -q -m "one"',
  '$ cat .git/HEAD',
  'ref: refs/heads/main',
  '$ cat .git/refs/heads/main | cut -c1-7',
  '65b92c1',
  '$ git branch fix',
  '$ ls .git/refs/heads',
  'fix',
  'main',
  '$ cat .git/refs/heads/fix | cut -c1-7',
  '65b92c1',
  '$ git commit -q -am "two"',
  '$ git log --oneline --all --decorate',
  'f80ed67 (HEAD -> main) two',
  '65b92c1 (fix) one',
  '$ git switch -q fix',
  '$ cat .git/HEAD',
  'ref: refs/heads/fix',
  '$ git switch -q --detach main',
  '$ cat .git/HEAD | cut -c1-7',
  'f80ed67',
  '$ git commit -q -am "three"',
  '$ git log --oneline --all --decorate',
  'd3b97fe (HEAD) three',
  'f80ed67 (main) two',
  '65b92c1 (fix) one',
  '$ git switch main',
  'Warning: you are leaving 1 commit behind, not connected to',
  'any of your branches:',
  '',
  '  d3b97fe three',
  '',
  "Switched to branch 'main'",
  '$ git log --oneline --all',
  'f80ed67 two',
  '65b92c1 one',
]

/** A plate on one of the three pads. focus: changed this step · safe: a ref · stored: a commit at rest · risk: in
 * danger of being lost · idle: no ref reaches it. */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'stored' | 'safe' | 'risk' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** HEAD, refs/heads, commits */
  cols: [Plate[], Plate[], Plate[]]
}

type S = Plate['state']
const head = (to: string, s: S = 'safe'): Plate => ({ id: 'head', label: `HEAD → ${to}`, state: s })
const detached = (id: string, s: S = 'risk'): Plate => ({ id: 'head', label: `HEAD ${id}`, state: s })
const main = (id: string, s: S = 'safe'): Plate => ({ id: 'main', label: `main → ${id}`, state: s })
const fix = (s: S = 'safe'): Plate => ({ id: 'fix', label: 'fix → 65b92c1', state: s })
const one = (s: S = 'stored'): Plate => ({ id: '65b92c1', label: '65b92c1 one', state: s })
const two = (s: S = 'stored'): Plate => ({ id: 'f80ed67', label: 'f80ed67 two', state: s })
const three = (s: S = 'stored', alert = false): Plate => ({ id: 'd3b97fe', label: 'd3b97fe three', state: s, alert })
const upTo = (n: number) => OUT.slice(0, n)

export const steps: Step[] = [
  {
    title: 'Two small text files',
    caption:
      '.git/HEAD holds one line, "ref: refs/heads/main": you are on main. The file main holds the id of the latest commit, 65b92c1. That is all a branch is.',
    line: 8,
    cols: [[head('main')], [main('65b92c1')], [one()]],
    out: upTo(7),
  },
  {
    title: 'A branch is a new file',
    caption:
      'git branch fix writes a file named fix with the same id. Nothing is copied: no files, no commits. Creating a branch costs 41 bytes.',
    line: 13,
    cols: [[head('main')], [main('65b92c1'), fix('focus')], [one()]],
    out: upTo(13),
  },
  {
    title: 'Commit moves one branch',
    caption:
      'A commit writes the new commit, then updates the branch HEAD names: main now holds f80ed67. fix still holds 65b92c1. log --decorate shows which name points where.',
    line: 18,
    cols: [[head('main')], [main('f80ed67', 'focus'), fix()], [two('focus'), one()]],
    out: upTo(17),
  },
  {
    title: 'Switching rewrites HEAD',
    caption:
      'git switch fix changes HEAD to "ref: refs/heads/fix" and puts fix\u2019s snapshot in the folder: app.txt says v1 again. No branch moved.',
    line: 22,
    cols: [[head('fix', 'focus')], [main('f80ed67'), fix()], [two(), one('focus')]],
    out: upTo(20),
  },
  {
    title: 'Detached HEAD',
    caption:
      'Switching to a commit instead of a branch writes the id straight into HEAD. This is detached HEAD: you are on a commit, and no branch file will move when you commit.',
    line: 26,
    cols: [[detached('f80ed67', 'focus')], [main('f80ed67'), fix()], [two('focus'), one()]],
    out: upTo(23),
  },
  {
    title: 'A commit only HEAD knows',
    caption:
      'The new commit d3b97fe has f80ed67 as its parent, and only HEAD holds its id. main and fix didn\u2019t move. log --all lists it because HEAD counts while you are here.',
    line: 29,
    cols: [[detached('d3b97fe')], [main('f80ed67'), fix()], [three('focus'), two(), one()]],
    out: upTo(28),
  },
  {
    title: 'Leaving it behind',
    caption:
      'Switching to main rewrites HEAD, and the last name for d3b97fe is gone. Git warns: one commit is "not connected to any of your branches". The warning is easy to scroll past.',
    line: 32,
    cols: [[head('main', 'focus')], [main('f80ed67'), fix()], [three('risk', true), two(), one()]],
    out: upTo(35),
  },
  {
    title: 'Not deleted, just unnamed',
    caption:
      'log --all no longer shows "three": it only follows names. The commit is still in .git/objects, and the reflog lesson shows how to get it back. Prevent it with git switch -c before you leave.',
    line: 33,
    cols: [[head('main')], [main('f80ed67'), fix()], [three('idle', true), two(), one()]],
    out: OUT,
  },
]
