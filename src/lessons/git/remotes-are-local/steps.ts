import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real git (`node scripts/check-git-lesson.mjs src/lessons/git/remotes-are-local`): a fresh temporary folder
 * holding your repo, a bare "origin" and Ben's clone, with a fixed clock, so every id is the same on every run. Output
 * copied verbatim; identical over three runs. `$ …` lines are the checker echoing each command.
 */
export const code = `git init -q --bare ../origin
git init -q
echo a > a.txt
git add a.txt
git commit -q -m "a"
git remote add origin ../origin
git push -q -u origin main
git clone -q ../origin ../ben

# origin/main is a file in your own repo.
cat .git/refs/remotes/origin/main | cut -c1-7
git branch -r

# Ben pushes b. You commit c.
echo b > ../ben/b.txt
as Ben git -C ../ben add b.txt
as Ben git -C ../ben commit -q -m "b"
as Ben git -C ../ben push -q
echo c > c.txt
git add c.txt
git commit -q -m "c"

# Nothing asked the remote: still "ahead 1".
git status -sb

# fetch moves origin/main, never main.
git fetch -q
git status -sb
git log --oneline main..origin/main

# pull is fetch plus a merge.
git pull -q --no-edit
git log --oneline --graph`

/** A commit in one repository. new: just made or just arrived · lost: work at risk · gone: unreachable. */
export interface Commit {
  id: string
  label: string
  state: 'rest' | 'new' | 'lost' | 'gone'
}

/** A branch or remote-tracking ref. moved: changed this step · stale: out of date · risk: about to lose work. */
export interface Ref {
  id: string
  label: string
  state: 'ok' | 'moved' | 'stale' | 'risk'
}

/** One repository: its history (oldest first) and its refs. */
export interface Repo {
  name: string
  commits: Commit[]
  refs: Ref[]
}

export interface Step extends BaseStep {
  /** Your repo, the remote, Ben's clone (left to right). */
  repos: Repo[]
}

const OUT = [
  '$ git init -q --bare ../origin',
  '$ git init -q',
  '$ git add a.txt',
  '$ git commit -q -m "a"',
  '$ git remote add origin ../origin',
  '$ git push -q -u origin main',
  '$ git clone -q ../origin ../ben',
  '$ cat .git/refs/remotes/origin/main | cut -c1-7',
  'a90714b',
  '$ git branch -r',
  '  origin/main',
  '$ as Ben git -C ../ben add b.txt',
  '$ as Ben git -C ../ben commit -q -m "b"',
  '$ as Ben git -C ../ben push -q',
  '$ git add c.txt',
  '$ git commit -q -m "c"',
  '$ git status -sb',
  '## main...origin/main [ahead 1]',
  '$ git fetch -q',
  '$ git status -sb',
  '## main...origin/main [ahead 1, behind 1]',
  '$ git log --oneline main..origin/main',
  '195aba0 b',
  '$ git pull -q --no-edit',
  '$ git log --oneline --graph',
  "*   4e34d81 Merge branch 'main' of ../origin",
  '|\\  ',
  '| * 195aba0 b',
  '* | bfefbbe c',
  '|/  ',
  '* a90714b a',
]
const upTo = (n: number) => OUT.slice(0, n)

const c =
  (id: string, label: string) =>
  (state: Commit['state'] = 'rest'): Commit => ({ id, label, state })
const A = c('a', 'a90714b a')
const B = c('b', '195aba0 b')
const C = c('c', 'bfefbbe c')
const M = c('m', '4e34d81 merge')
const main = (to: string, state: Ref['state'] = 'ok'): Ref => ({ id: 'main', label: `main → ${to}`, state })
const om = (to: string, state: Ref['state'] = 'ok'): Ref => ({ id: 'om', label: `origin/main→${to}`, state })

const you = (commits: Commit[], refs: Ref[]): Repo => ({ name: 'you', commits, refs })
const origin = (commits: Commit[], refs: Ref[]): Repo => ({ name: 'origin', commits, refs })
const ben = (commits: Commit[], refs: Ref[]): Repo => ({ name: 'ben', commits, refs })

export const steps: Step[] = [
  {
    title: 'Push to a remote',
    caption:
      'Your repo has one commit, a, and pushes it to origin, a bare repo next door. Pushing also writes origin/main into your repo: your note of where origin’s main was.',
    line: 7,
    repos: [you([A()], [main('a'), om('a', 'moved')]), origin([A('new')], [main('a', 'moved')]), ben([], [])],
    out: upTo(6),
  },
  {
    title: 'Ben clones',
    caption:
      'Ben clones origin and gets the same commit, same id, a90714b. His repo also gets an origin/main of its own: every clone keeps its own notes.',
    line: 8,
    repos: [you([A()], [main('a'), om('a')]), origin([A()], [main('a')]), ben([A('new')], [main('a'), om('a')])],
    out: upTo(7),
  },
  {
    title: 'origin/main is a local file',
    caption:
      'origin/main is a file in your own .git holding one id. git branch -r lists these files. Reading it doesn’t contact the remote at all.',
    line: 11,
    repos: [you([A()], [main('a'), om('a', 'moved')]), origin([A()], [main('a')]), ben([A()], [main('a'), om('a')])],
    out: upTo(11),
  },
  {
    title: 'Ben pushes b',
    caption:
      'Ben commits b and pushes. Origin’s main now points at b. Your repo hasn’t heard about it: nothing tells a clone when the remote changes.',
    line: 18,
    repos: [
      you([A()], [main('a'), om('a', 'stale')]),
      origin([A(), B('new')], [main('b', 'moved')]),
      ben([A(), B()], [main('b'), om('b')]),
    ],
    out: upTo(14),
  },
  {
    title: 'You commit c',
    caption:
      'Meanwhile you commit c on top of a. Your main moves to c. Your origin/main still says a, because that is what it last saw.',
    line: 21,
    repos: [
      you([A(), C('new')], [main('c', 'moved'), om('a', 'stale')]),
      origin([A(), B()], [main('b')]),
      ben([A(), B()], [main('b'), om('b')]),
    ],
    out: upTo(16),
  },
  {
    title: '"ahead 1", and wrong',
    caption:
      'status compares main with your stale origin/main and reports ahead 1, nothing behind. Ben’s b exists, but status only reads local files.',
    line: 24,
    repos: [
      you([A(), C()], [main('c'), om('a', 'risk')]),
      origin([A(), B()], [main('b')]),
      ben([A(), B()], [main('b'), om('b')]),
    ],
    out: upTo(18),
  },
  {
    title: 'fetch updates the notes',
    caption:
      'fetch downloads b and moves origin/main to it. Your main stays on c: fetch never touches your branches. Now status says ahead 1, behind 1.',
    line: 28,
    repos: [
      you([A(), C(), B('new')], [main('c'), om('b', 'moved')]),
      origin([A(), B()], [main('b')]),
      ben([A(), B()], [main('b'), om('b')]),
    ],
    out: upTo(21),
  },
  {
    title: 'See what came in',
    caption:
      'main..origin/main lists commits origin/main has and main doesn’t: b. This is the moment to read what arrived, before anything is merged.',
    line: 29,
    repos: [
      you([A(), C(), B('new')], [main('c'), om('b')]),
      origin([A(), B()], [main('b')]),
      ben([A(), B()], [main('b'), om('b')]),
    ],
    out: upTo(23),
  },
  {
    title: 'pull = fetch + merge',
    caption:
      'pull fetched again, then merged origin/main into main, making a merge commit with two parents, c and b. Only this step changed your branch.',
    line: 33,
    repos: [
      you([A(), C(), B(), M('new')], [main('merge', 'moved'), om('b')]),
      origin([A(), B()], [main('b')]),
      ben([A(), B()], [main('b'), om('b')]),
    ],
    out: OUT,
  },
]
