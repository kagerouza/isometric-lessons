import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real git (`node scripts/check-git-lesson.mjs src/lessons/git/reviewing-history`): a fresh temporary repo
 * with a fixed clock, so every id is the same on every run. Output copied verbatim; identical over three runs.
 * `save` is a three-line helper (write a file, add, commit); its indented body is not echoed.
 */
export const code = `save() {
  printf "$2" > "$1"
  git add "$1"
  git commit -qm "$3"
}
git init -q
save fee.cfg 'rate = 2\\n' "base"
git switch -qc ai

# Version 1 of the AI's branch, as reviewed.
save test.js 'test(fee)\\n' "add tests"
V='rate = 2\\nmin = 1\\ncap = 100\\nround = up\\n'
save fee.cfg "$V" "cap fee"
save README 'Fees are capped at 100.\\n' "docs"
git tag reviewed
git log --oneline main..

# "Rebased on main, no changes": version 2.
git reset -q --hard main
save test.js 'test(fee)\\n' "add tests"
save fee.cfg "\${V/100/1000}" "cap fee"
save README 'Fees are capped at 100.\\n' "docs"
git log --oneline main..

# Compare the two versions commit by commit.
git range-diff reviewed...ai

# Ask it to pair commits that changed more.
git range-diff --creation-factor=100 reviewed...ai`

/** A commit on one side. new: just made · lost: the change the review missed · gone: no branch points here. */
export interface Commit {
  id: string
  label: string
  state: 'rest' | 'new' | 'lost' | 'gone'
}

/** A ref, or one line of range-diff's verdict. ok: same · moved: changed this step · stale: unpaired · risk: changed. */
export interface Ref {
  id: string
  label: string
  state: 'ok' | 'moved' | 'stale' | 'risk'
}

/** One pad: a version of the branch (oldest commit first) with its refs, or range-diff's verdicts. */
export interface Repo {
  name: string
  commits: Commit[]
  refs: Ref[]
}

export interface Step extends BaseStep {
  /** The reviewed version, the pushed version, range-diff (left to right). */
  repos: Repo[]
}

const OUT = [
  '$ git init -q',
  '$ git switch -qc ai',
  '$ git tag reviewed',
  '$ git log --oneline main..',
  '9d373f4 docs',
  '31d5306 cap fee',
  '84295cb add tests',
  '$ git reset -q --hard main',
  '$ git log --oneline main..',
  '5060e3a docs',
  '3215afc cap fee',
  'ce58286 add tests',
  '$ git range-diff reviewed...ai',
  '1:  84295cb = 1:  ce58286 add tests',
  '2:  31d5306 < -:  ------- cap fee',
  '-:  ------- > 2:  3215afc cap fee',
  '3:  9d373f4 = 3:  5060e3a docs',
  '$ git range-diff --creation-factor=100 reviewed...ai',
  '1:  84295cb = 1:  ce58286 add tests',
  '2:  31d5306 ! 2:  3215afc cap fee',
  '    @@ fee.cfg',
  '     @@',
  '      rate = 2',
  '     +min = 1',
  '    -+cap = 100',
  '    ++cap = 1000',
  '     +round = up',
  '3:  9d373f4 = 3:  5060e3a docs',
]
const upTo = (n: number) => OUT.slice(0, n)

const c =
  (id: string, label: string) =>
  (state: Commit['state'] = 'rest'): Commit => ({ id, label, state })
const T1 = c('t1', '84295cb tests')
const F1 = c('f1', '31d5306 cap fee')
const D1 = c('d1', '9d373f4 docs')
const T2 = c('t2', 'ce58286 tests')
const F2 = c('f2', '3215afc cap fee')
const D2 = c('d2', '5060e3a docs')
const r = (id: string, label: string, state: Ref['state'] = 'ok'): Ref => ({ id, label, state })

const v1 = (commits: Commit[], refs: Ref[]): Repo => ({ name: 'v1 (reviewed)', commits, refs })
const v2 = (commits: Commit[], refs: Ref[]): Repo => ({ name: 'v2 (pushed)', commits, refs })
const rd = (refs: Ref[]): Repo => ({ name: 'range-diff', commits: [], refs })

const TAG = r('tag', 'tag: reviewed')
const V1 = v1([T1(), F1(), D1()], [TAG])
const V2 = v2([T2(), F2(), D2()], [r('ai', 'branch: ai')])

export const steps: Step[] = [
  {
    title: 'The branch you reviewed',
    caption:
      'An AI agent opened a branch with three commits: tests, a fee cap of 100, docs. You read it and approved. A tag, reviewed, marks exactly what you read.',
    line: 16,
    repos: [v1([T1(), F1(), D1()], [r('ai', 'branch: ai'), r('tag', 'tag: reviewed', 'moved')]), v2([], []), rd([])],
    out: upTo(7),
  },
  {
    title: '"Rebased, no changes"',
    caption:
      'The agent rewrites the branch and force-pushes, saying it only rebased. Here it starts again from main; the branch ai leaves your reviewed commits behind.',
    line: 19,
    repos: [v1([T1(), F1(), D1()], [TAG]), v2([], [r('ai', 'branch: ai', 'moved')]), rd([])],
    out: upTo(8),
  },
  {
    title: 'Three new commits',
    caption:
      'It commits the same three steps again. One of them is not quite the same: the cap is now 1000. The commit message and the docs still say 100.',
    line: 22,
    repos: [V1, v2([T2(), F2('new'), D2()], [r('ai', 'branch: ai', 'moved')]), rd([])],
    out: upTo(8),
  },
  {
    title: 'Every id is new',
    caption:
      'All three commits have new ids, even the two whose content is identical: a commit’s id covers its parent and dates too. Comparing ids tells you nothing.',
    line: 23,
    repos: [V1, v2([T2('new'), F2('new'), D2('new')], [r('ai', 'branch: ai')]), rd([])],
    out: upTo(12),
  },
  {
    title: 'range-diff pairs the commits',
    caption:
      'range-diff compares the two versions commit by commit, by their patches. = means the same change. But cap fee shows as < removed and > added, as if replaced.',
    line: 26,
    repos: [
      V1,
      V2,
      rd([r('t', '= add tests'), r('fo', '< cap fee', 'stale'), r('fn', '> cap fee', 'stale'), r('d', '= docs')]),
    ],
    out: upTo(17),
  },
  {
    title: 'Pair what changed',
    caption:
      'Small patches that differ look unrelated to range-diff. Raising --creation-factor makes it pair them anyway: ! marks a commit whose change was altered.',
    line: 29,
    repos: [
      v1([T1(), F1('lost'), D1()], [TAG]),
      v2([T2(), F2('lost'), D2()], [r('ai', 'branch: ai')]),
      rd([r('t', '= add tests'), r('f', '! cap fee', 'risk'), r('d', '= docs')]),
    ],
    out: upTo(28),
  },
  {
    title: 'A diff of the diffs',
    caption:
      'Below the ! comes a diff of the two patches: -+cap = 100 was in the reviewed patch, ++cap = 1000 is in the new one. That is the line to re-review, and only that one.',
    line: 29,
    repos: [
      v1([T1(), F1('lost'), D1()], [TAG]),
      v2([T2(), F2('lost'), D2()], [r('ai', 'branch: ai')]),
      rd([r('t', '= add tests'), r('f', '! cap fee', 'risk'), r('d', '= docs')]),
    ],
    out: OUT,
  },
]
