import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real git (`node scripts/check-git-lesson.mjs src/lessons/git/force-push-safely`): a fresh temporary folder
 * holding your repo, a bare "origin" and Ben's clone, with a fixed clock, so every id is the same on every run. Output
 * copied verbatim; identical over three runs. The ids of b (53697c2) and c (dcac55a), which the sample never prints,
 * come from the same run with `git -C ../ben log --oneline` added at the end.
 */
export const code = `git init -q --bare ../origin
git init -q
echo a > a.txt
git add a.txt
git commit -q -m "a"
echo b > b.txt
git add b.txt
git commit -q -m "b"
git remote add origin ../origin
git push -q -u origin main
git clone -q ../origin ../ben

# Ben builds c on top of b and pushes it.
echo c > ../ben/c.txt
as Ben git -C ../ben add c.txt
as Ben git -C ../ben commit -qm "c"
as Ben git -C ../ben push -q

# You reword b: a new commit with a new id.
git commit -q --amend -m "b2"
git push -q
git push -q --force-with-lease

# A fetch "to be safe" moves the lease to c.
git fetch -q
git push -q --force-with-lease --force-if-includes
git push -q --force-with-lease
git log --oneline origin/main`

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
  '$ git add b.txt',
  '$ git commit -q -m "b"',
  '$ git remote add origin ../origin',
  '$ git push -q -u origin main',
  '$ git clone -q ../origin ../ben',
  '$ as Ben git -C ../ben add c.txt',
  '$ as Ben git -C ../ben commit -qm "c"',
  '$ as Ben git -C ../ben push -q',
  '$ git commit -q --amend -m "b2"',
  '$ git push -q',
  'To ../origin',
  ' ! [rejected]        main -> main (fetch first)',
  "error: failed to push some refs to '../origin'",
  '$ git push -q --force-with-lease',
  'To ../origin',
  ' ! [rejected]        main -> main (stale info)',
  "error: failed to push some refs to '../origin'",
  '$ git fetch -q',
  '$ git push -q --force-with-lease --force-if-includes',
  'To ../origin',
  ' ! [rejected]        main -> main (remote ref updated since checkout)',
  "error: failed to push some refs to '../origin'",
  '$ git push -q --force-with-lease',
  '$ git log --oneline origin/main',
  'eaa6a65 b2',
  'a90714b a',
]
const upTo = (n: number) => OUT.slice(0, n)

const c =
  (id: string, label: string) =>
  (state: Commit['state'] = 'rest'): Commit => ({ id, label, state })
const A = c('a', 'a90714b a')
const B = c('b', '53697c2 b')
const C = c('c', 'dcac55a c')
const B2 = c('b2', 'eaa6a65 b2')
const main = (to: string, state: Ref['state'] = 'ok'): Ref => ({ id: 'main', label: `main → ${to}`, state })
const om = (to: string, state: Ref['state'] = 'ok'): Ref => ({ id: 'om', label: `origin/main→${to}`, state })

const you = (commits: Commit[], refs: Ref[]): Repo => ({ name: 'you', commits, refs })
const origin = (commits: Commit[], refs: Ref[]): Repo => ({ name: 'origin', commits, refs })
const ben = (commits: Commit[], refs: Ref[]): Repo => ({ name: 'ben', commits, refs })

const BEN = ben([A(), B(), C()], [main('c'), om('c')])

export const steps: Step[] = [
  {
    title: 'One shared history',
    caption:
      'You pushed a and b, and Ben cloned. All three repos hold the same two commits, and every main points at b.',
    line: 11,
    repos: [
      you([A(), B()], [main('b'), om('b')]),
      origin([A(), B()], [main('b')]),
      ben([A(), B('new')], [main('b'), om('b')]),
    ],
    out: upTo(9),
  },
  {
    title: 'Ben pushes c',
    caption:
      'Ben builds c on top of b and pushes. Origin’s main moves to c. Your origin/main still says b: you haven’t fetched.',
    line: 17,
    repos: [
      you([A(), B()], [main('b'), om('b', 'stale')]),
      origin([A(), B(), C('new')], [main('c', 'moved')]),
      ben([A(), B(), C()], [main('c'), om('c')]),
    ],
    out: upTo(12),
  },
  {
    title: 'Amend makes a new commit',
    caption:
      'You reword b. Commits can’t change, so amend writes b2 with a new id, whose parent is a. Your main moves to b2; b is left behind.',
    line: 20,
    repos: [
      you([A(), B('gone'), B2('new')], [main('b2', 'moved'), om('b', 'stale')]),
      origin([A(), B(), C()], [main('c')]),
      BEN,
    ],
    out: upTo(13),
  },
  {
    title: 'A plain push is refused',
    caption:
      'Origin’s main is at c, which b2 doesn’t contain. A normal push only moves a branch forward, so origin refuses: fetch first.',
    line: 21,
    repos: [you([A(), B('gone'), B2()], [main('b2'), om('b', 'stale')]), origin([A(), B(), C()], [main('c')]), BEN],
    out: upTo(17),
  },
  {
    title: 'The lease protects c',
    caption:
      '--force-with-lease says: overwrite, but only if origin’s main is still where my origin/main says, b. It is at c, so the push is refused: stale info.',
    line: 22,
    repos: [
      you([A(), B('gone'), B2()], [main('b2'), om('b', 'stale')]),
      origin([A(), B(), C()], [main('c', 'risk')]),
      BEN,
    ],
    out: upTo(21),
  },
  {
    title: 'A fetch moves the lease',
    caption:
      'A fetch "to be safe" downloads c and moves your origin/main to it. You haven’t looked at c, but the lease now matches the remote.',
    line: 25,
    repos: [
      you([A(), B('gone'), B2(), C('new')], [main('b2'), om('c', 'moved')]),
      origin([A(), B(), C()], [main('c')]),
      BEN,
    ],
    out: upTo(22),
  },
  {
    title: '--force-if-includes still refuses',
    caption:
      'This flag also checks that c is somewhere in your main’s own history (its reflog). It isn’t: you fetched c but never built on it. Refused again.',
    line: 26,
    repos: [you([A(), B('gone'), B2(), C()], [main('b2'), om('c')]), origin([A(), B(), C()], [main('c', 'risk')]), BEN],
    out: upTo(26),
  },
  {
    title: 'The lease alone overwrites',
    caption:
      '--force-with-lease on its own only compares with origin/main, which now says c. The check passes and origin’s main jumps to b2. Ben’s c is no longer on origin.',
    line: 27,
    repos: [
      you([A(), B('gone'), B2(), C()], [main('b2'), om('b2', 'moved')]),
      origin([A(), B('gone'), C('lost'), B2('new')], [main('b2', 'moved')]),
      BEN,
    ],
    out: upTo(27),
  },
  {
    title: 'Only Ben has c now',
    caption:
      'origin/main shows b2 and a. No error, no warning. c now exists only in Ben’s clone and in your fetched copy. Look at what you are about to replace before you force.',
    line: 28,
    repos: [
      you([A(), B('gone'), B2(), C()], [main('b2'), om('b2')]),
      origin([A(), B('gone'), C('lost'), B2()], [main('b2')]),
      ben([A(), B(), C()], [main('c'), om('c', 'stale')]),
    ],
    out: OUT,
  },
]
