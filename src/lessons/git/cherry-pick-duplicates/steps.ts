import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real git (`node scripts/check-git-lesson.mjs src/lessons/git/cherry-pick-duplicates`): a fresh temporary
 * repo, fixed names and clock, so every id is the same on every run. Output copied verbatim; identical over three
 * runs. cherry-pick's output is cut to its first line; patch-id's to the first 7 characters of the patch id.
 */
export const code = `git init -q
printf 'a\\nb\\nc\\n' > f.txt
git add f.txt
git commit -q -m "base"
git branch release
sed -i 's/^b$/b-fix/' f.txt
git commit -q -am "fix b"

# Copy the fix to the release branch.
git switch -q release
git cherry-pick main | head -1

# Same change, two ids.
git log --format='%h %s' -1 main
git log --format='%h %s' -1 release
git show main | git patch-id | cut -c1-7
git show release | git patch-id | cut -c1-7
git log --oneline --cherry-mark main...release

# main keeps working on the fixed line.
git switch -q main
sed -i 's/^b-fix$/b-fix2/' f.txt
git commit -q -am "better fix"
git merge release
cat f.txt`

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

/** A plate on the front row: line b of f.txt on each branch, or the patch id of the fix */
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
  '$ git add f.txt',
  '$ git commit -q -m "base"',
  '$ git branch release',
  '$ git commit -q -am "fix b"',
  '$ git switch -q release',
  '$ git cherry-pick main | head -1',
  '[release eb41638] fix b',
  "$ git log --format='%h %s' -1 main",
  'c2b007f fix b',
  "$ git log --format='%h %s' -1 release",
  'eb41638 fix b',
  '$ git show main | git patch-id | cut -c1-7',
  '81c35db',
  '$ git show release | git patch-id | cut -c1-7',
  '81c35db',
  '$ git log --oneline --cherry-mark main...release',
  '= eb41638 fix b',
  '= c2b007f fix b',
  '$ git switch -q main',
  '$ git commit -q -am "better fix"',
  '$ git merge release',
  'Auto-merging f.txt',
  'CONFLICT (content): Merge conflict in f.txt',
  'Automatic merge failed; fix conflicts and then commit the result.',
  '$ cat f.txt',
  'a',
  '<<<<<<< HEAD',
  'b-fix2',
  '=======',
  'b-fix',
  '>>>>>>> release',
  'c',
]
const upTo = (n: number) => OUT.slice(0, n)

const C = (id: string, col: number, lane: 0 | 1, state: Commit['state'] = 'rest'): Commit => ({ id, col, lane, state })
const base = (s?: Commit['state']) => C('f775255', 0, 0, s)
const fix = (s?: Commit['state']) => C('c2b007f', 1, 0, s)
const pick = (s?: Commit['state']) => C('eb41638', 1, 1, s)
const better = (s?: Commit['state']) => C('385e347', 2, 0, s)
const main = (at: string, state: Ref['state'] = 'branch'): Ref => ({ id: 'main', label: 'main', at, state })
const release = (at: string, state: Ref['state'] = 'branch'): Ref => ({
  id: 'release',
  label: 'release',
  at,
  state,
})
const P = (id: string, label: string, state: Plate['state'] = 'ok'): Plate => ({ id, label, state })
const onMain = (b: string, s?: Plate['state']) => P('main', `main: ${b}`, s)
const onRel = (b: string, s?: Plate['state']) => P('rel', `release: ${b}`, s)
const patch = (s: Plate['state'] = 'stored') => P('patch', 'patch 81c35db', s)
const L1: [string, string][] = [['f775255', 'c2b007f']]
const L2: [string, string][] = [...L1, ['f775255', 'eb41638']]
const L3: [string, string][] = [...L2, ['c2b007f', '385e347']]

export const steps: Step[] = [
  {
    title: 'One file, line b',
    caption:
      'f.txt has three lines. The plates show line b as each branch has it. A release branch is about to start here.',
    line: 4,
    commits: [base('focus')],
    links: [],
    refs: [main('f775255')],
    plates: [onMain('b', 'plain')],
    out: upTo(3),
  },
  {
    title: 'A fix on main',
    caption: 'release starts at base. Then main gets a fix: line b becomes b-fix, in commit c2b007f.',
    line: 7,
    commits: [base(), fix('focus')],
    links: L1,
    refs: [main('c2b007f', 'focus'), release('f775255')],
    plates: [onMain('b-fix', 'focus'), onRel('b', 'plain')],
    out: upTo(5),
  },
  {
    title: 'Copy it to release',
    caption:
      'release needs the fix too, but not everything else on main, so Ana cherry-picks it: git applies c2b007f\u2019s change on release as a new commit.',
    line: 11,
    commits: [base(), fix(), pick('focus')],
    links: L2,
    refs: [main('c2b007f'), release('eb41638', 'focus')],
    plates: [onMain('b-fix'), onRel('b-fix', 'focus')],
    out: upTo(8),
  },
  {
    title: 'Same change, two ids',
    caption:
      'The copy has a different parent and date, so a different id: eb41638. To git these are two unrelated commits that happen to have the same message.',
    line: 15,
    commits: [base(), fix('focus'), pick('focus')],
    links: L2,
    refs: [main('c2b007f'), release('eb41638')],
    plates: [onMain('b-fix'), onRel('b-fix')],
    out: upTo(12),
  },
  {
    title: 'The patch id matches',
    caption:
      'patch-id hashes the diff itself, ignoring line numbers and whitespace. Both commits give 81c35db: that is how git can tell a copy from new work.',
    line: 17,
    commits: [base(), fix(), pick()],
    links: L2,
    refs: [main('c2b007f'), release('eb41638')],
    plates: [onMain('b-fix'), onRel('b-fix'), patch('focus')],
    out: upTo(16),
  },
  {
    title: '= marks the copies',
    caption:
      'log --cherry-mark compares the two branches by patch id and marks each commit that has an equivalent on the other side with =.',
    line: 18,
    commits: [base(), fix('good'), pick('good')],
    links: L2,
    refs: [main('c2b007f'), release('eb41638')],
    plates: [onMain('b-fix'), onRel('b-fix'), patch()],
    out: upTo(19),
  },
  {
    title: 'main improves the fix',
    caption: 'On main, the fixed line changes again, to b-fix2. release still has the first version of the fix.',
    line: 23,
    commits: [base(), fix(), pick(), better('focus')],
    links: L3,
    refs: [main('385e347', 'focus'), release('eb41638')],
    plates: [onMain('b-fix2', 'focus'), onRel('b-fix'), patch()],
    out: upTo(21),
  },
  {
    title: 'Merging release conflicts',
    caption:
      'Merge compares both sides with base, where line b was plain b. main says b-fix2, release says b-fix: two different changes to one line, a conflict.',
    line: 24,
    commits: [base('focus'), fix(), pick(), better()],
    links: L3,
    refs: [main('385e347', 'risk'), release('eb41638')],
    plates: [onMain('b-fix2', 'risk'), onRel('b-fix', 'risk'), patch()],
    rings: ['main', 'rel'],
    out: upTo(25),
  },
  {
    title: 'A conflict with your own fix',
    caption:
      'Merge doesn\u2019t look at patch ids, only at the base and the two tips. Had the fix been committed on release and merged into main, both would share it and only b-fix2 would count as a change.',
    line: 25,
    commits: [base(), fix('risk'), pick('risk'), better()],
    links: L3,
    refs: [main('385e347', 'risk'), release('eb41638')],
    plates: [onMain('b-fix2', 'risk'), onRel('b-fix', 'risk'), patch()],
    rings: ['c2b007f', 'eb41638'],
    out: OUT,
  },
]
