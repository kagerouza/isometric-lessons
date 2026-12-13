import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real git (`node scripts/check-git-lesson.mjs src/lessons/git/reset-revert-restore`): a fresh temporary
 * repo, fixed names and clock, so every id is the same on every run. Output copied verbatim; identical over three
 * runs. revert's output is cut to its first line: the rest repeats the date and the diff stat.
 */
export const code = `git init -q
echo v1 > a.txt
git add a.txt
git commit -q -m "v1"
echo v2 > a.txt
git commit -q -am "v2"
echo v3 > a.txt
git commit -q -am "v3"
git log --oneline

# --soft moves only the branch.
git reset -q --soft HEAD~1
git log --oneline -1
git status -s

# --mixed (the default) also resets the index.
git reset -q --mixed HEAD
git status -s

# --hard also overwrites the folder.
git reset -q --hard HEAD
cat a.txt

# revert adds a commit that undoes one.
git revert --no-edit HEAD | head -1
git log --oneline
cat a.txt

# restore copies files, never moves a branch.
echo draft > a.txt
git add a.txt
git restore --staged a.txt
git status -s
git restore a.txt
cat a.txt`

/** A commit in the history. rest: stored · focus: this step's commit · good: the fix, or tested good · risk: a
 * duplicate, a conflict, or tested bad · gone: no branch points to it any more. */
export interface Commit {
  id: string
  col: number
  lane: 0 | 1
  state: 'rest' | 'focus' | 'good' | 'risk' | 'gone'
}

/** A branch or HEAD, drawn as a thin plate in front of the commit it points to. */
export interface Ref {
  id: string
  label: string
  at: string
  state: 'branch' | 'focus' | 'risk'
}

/** A plate on the front row: the content of a.txt in the branch's commit, the index or the folder */
export interface Plate {
  id: string
  label: string
  state: 'plain' | 'ok' | 'stored' | 'focus' | 'risk'
}

export interface Step extends BaseStep {
  commits: Commit[]
  /** Parent → child. */
  links: [string, string][]
  refs: Ref[]
  plates: Plate[]
  /** Commit or plate ids that get an alert ring. */
  rings?: string[]
}

const OUT = [
  '$ git init -q',
  '$ git add a.txt',
  '$ git commit -q -m "v1"',
  '$ git commit -q -am "v2"',
  '$ git commit -q -am "v3"',
  '$ git log --oneline',
  '04b448c v3',
  'f480262 v2',
  'b5ca548 v1',
  '$ git reset -q --soft HEAD~1',
  '$ git log --oneline -1',
  'f480262 v2',
  '$ git status -s',
  'M  a.txt',
  '$ git reset -q --mixed HEAD',
  '$ git status -s',
  ' M a.txt',
  '$ git reset -q --hard HEAD',
  '$ cat a.txt',
  'v2',
  '$ git revert --no-edit HEAD | head -1',
  '[main 9f4af6a] Revert "v2"',
  '$ git log --oneline',
  '9f4af6a Revert "v2"',
  'f480262 v2',
  'b5ca548 v1',
  '$ cat a.txt',
  'v1',
  '$ git add a.txt',
  '$ git restore --staged a.txt',
  '$ git status -s',
  ' M a.txt',
  '$ git restore a.txt',
  '$ cat a.txt',
  'v1',
]
const upTo = (n: number) => OUT.slice(0, n)

const C = (id: string, col: number, lane: 0 | 1, state: Commit['state'] = 'rest'): Commit => ({ id, col, lane, state })
const v1 = () => C('b5ca548', 0, 0)
const v2 = (s?: Commit['state']) => C('f480262', 1, 0, s)
const v3 = (s?: Commit['state']) => C('04b448c', 2, 0, s)
/** v3 after the branch has left it: set aside in the back lane. */
const v3off = (s: Commit['state'] = 'gone') => C('04b448c', 2, 1, s)
const rev = (s?: Commit['state']) => C('9f4af6a', 2, 0, s)
const main = (at: string, state: Ref['state'] = 'branch'): Ref => ({ id: 'main', label: 'main', at, state })
const trees = (branch: [string, Plate['state']], index: [string, Plate['state']], folder: [string, Plate['state']]) => [
  { id: 'branch', label: `branch: ${branch[0]}`, state: branch[1] },
  { id: 'index', label: `index: ${index[0]}`, state: index[1] },
  { id: 'folder', label: `folder: ${folder[0]}`, state: folder[1] },
]
const L: [string, string][] = [
  ['b5ca548', 'f480262'],
  ['f480262', '04b448c'],
]
const LR: [string, string][] = [...L, ['f480262', '9f4af6a']]

export const steps: Step[] = [
  {
    title: 'Three copies agree',
    caption:
      'Three commits, v1 to v3. The branch\u2019s commit, the index and the folder all hold v3. Every undo command moves some of these three and leaves the rest.',
    line: 9,
    commits: [v1(), v2(), v3('focus')],
    links: L,
    refs: [main('04b448c')],
    plates: trees(['v3', 'ok'], ['v3', 'ok'], ['v3', 'ok']),
    out: upTo(9),
  },
  {
    title: '--soft moves the branch',
    caption:
      'reset --soft HEAD~1 points main at v2 and touches nothing else. v3 is no longer on the branch, but the index and the folder still hold its content.',
    line: 12,
    commits: [v1(), v2(), v3off()],
    links: L,
    refs: [main('f480262', 'focus')],
    plates: trees(['v2', 'focus'], ['v3', 'stored'], ['v3', 'stored']),
    out: upTo(10),
  },
  {
    title: 'Staged, ready to commit',
    caption:
      'status shows M in the first column: the index differs from the branch. Committing now would make v3 again, with a new id. --soft is how you squash or redo a commit.',
    line: 14,
    commits: [v1(), v2(), v3off()],
    links: L,
    refs: [main('f480262')],
    plates: trees(['v2', 'ok'], ['v3', 'stored'], ['v3', 'stored']),
    out: upTo(14),
  },
  {
    title: '--mixed resets the index',
    caption:
      'reset --mixed (the default) also copies the branch\u2019s version into the index. v3 is now only in the folder: status shows M in the second column, not staged.',
    line: 18,
    commits: [v1(), v2(), v3off()],
    links: L,
    refs: [main('f480262')],
    plates: trees(['v2', 'ok'], ['v2', 'focus'], ['v3', 'risk']),
    out: upTo(17),
  },
  {
    title: '--hard overwrites the folder',
    caption:
      'reset --hard copies v2 into the folder too. All three agree again, and v3 is in no branch, index or file. Only the reflog still knows 04b448c.',
    line: 22,
    commits: [v1(), v2(), v3off('risk')],
    links: L,
    refs: [main('f480262')],
    plates: trees(['v2', 'ok'], ['v2', 'ok'], ['v2', 'focus']),
    rings: ['04b448c'],
    out: upTo(20),
  },
  {
    title: 'revert adds a commit',
    caption:
      'revert doesn\u2019t move the branch back. It makes a new commit whose change is the opposite of v2\u2019s, so a.txt goes back to v1 while v2 stays in history.',
    line: 25,
    commits: [v1(), v2(), v3off(), rev('focus')],
    links: LR,
    refs: [main('9f4af6a', 'focus')],
    plates: trees(['v1', 'focus'], ['v1', 'ok'], ['v1', 'ok']),
    out: upTo(22),
  },
  {
    title: 'Safe for shared branches',
    caption:
      'History only grew: v1, v2, then "Revert v2". Anyone who already has v2 just pulls one more commit. On a pushed branch, revert; don\u2019t reset.',
    line: 27,
    commits: [v1(), v2(), v3off(), rev('good')],
    links: LR,
    refs: [main('9f4af6a')],
    plates: trees(['v1', 'ok'], ['v1', 'ok'], ['v1', 'ok']),
    out: upTo(28),
  },
  {
    title: 'A draft, staged',
    caption:
      'Ana writes a draft and adds it. The index now holds "draft"; the branch still says v1. No commit points to the draft.',
    line: 31,
    commits: [v1(), v2(), v3off(), rev()],
    links: LR,
    refs: [main('9f4af6a')],
    plates: trees(['v1', 'ok'], ['draft', 'focus'], ['draft', 'stored']),
    out: upTo(29),
  },
  {
    title: 'restore --staged',
    caption:
      'restore --staged copies the branch\u2019s version into the index, unstaging the draft. The folder keeps it. restore never moves a branch; it only copies files.',
    line: 33,
    commits: [v1(), v2(), v3off(), rev()],
    links: LR,
    refs: [main('9f4af6a')],
    plates: trees(['v1', 'ok'], ['v1', 'focus'], ['draft', 'risk']),
    out: upTo(32),
  },
  {
    title: 'restore overwrites the file',
    caption:
      'restore without --staged copies the index\u2019s v1 over the folder. The draft is gone from the folder, without a question. Because it was added once, a blob of it is left in .git, but only git fsck can find it.',
    line: 35,
    commits: [v1(), v2(), v3off(), rev()],
    links: LR,
    refs: [main('9f4af6a')],
    plates: trees(['v1', 'ok'], ['v1', 'ok'], ['v1', 'focus']),
    rings: ['folder'],
    out: OUT,
  },
]
