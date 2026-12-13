import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real git (`node scripts/check-git-lesson.mjs src/lessons/git/the-index`): a fresh temporary repo, fixed
 * name and clock, so every id is the same on every run. Output copied verbatim; identical over three runs.
 * ls-files is cut to the mode, a 7-character id and the stage number; diffs use -U0 and are cut to their last lines.
 */
export const code = `git init -q
printf 'a\\nb\\n' > app.txt
git add app.txt
git commit -q -m "start"

# The index: one line per file, with its blob id.
git ls-files -s | cut -c1-14,48-

# Edit: the folder differs from the index.
printf 'a\\nB\\n' > app.txt
git status -s

# add copies the content into the index.
git add app.txt
git status -s

# Edit again: now it differs from HEAD and the
# index, in two different ways.
printf 'A\\nB\\n' > app.txt
git status -s

# diff: index vs folder. --staged: HEAD vs index.
git diff -U0 | tail -2
git diff --staged -U0 | tail -2

# Commit takes the index, not the folder.
git commit -q -m "B only"
git show --format= -U0 HEAD | tail -2
git status -s`

const OUT = [
  '$ git init -q',
  '$ git add app.txt',
  '$ git commit -q -m "start"',
  '$ git ls-files -s | cut -c1-14,48-',
  '100644 422c2b7 0\tapp.txt',
  '$ git status -s',
  ' M app.txt',
  '$ git add app.txt',
  '$ git status -s',
  'M  app.txt',
  '$ git status -s',
  'MM app.txt',
  '$ git diff -U0 | tail -2',
  '-a',
  '+A',
  '$ git diff --staged -U0 | tail -2',
  '-b',
  '+B',
  '$ git commit -q -m "B only"',
  '$ git show --format= -U0 HEAD | tail -2',
  '-b',
  '+B',
  '$ git status -s',
  ' M app.txt',
]

/** A plate on one of the three pads. focus: changed this step · stored: same as the copy to its right ·
 * risk: differs from the copy to its right · safe: matches · idle: status column with nothing to report. */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'stored' | 'safe' | 'risk' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** folder, index, HEAD */
  cols: [Plate[], Plate[], Plate[]]
}

type S = Plate['state']
const folder = (text: string, s: S): Plate => ({ id: 'dir', label: `app.txt: ${text}`, state: s })
const status = (cols: string): Plate => ({ id: 'status', label: `status: ${cols}`, state: 'idle' })
const index = (text: string, s: S = 'stored'): Plate => ({ id: 'idx', label: `app.txt: ${text}`, state: s })
const head = (text: string, s: S = 'stored'): Plate => ({ id: 'head', label: `app.txt: ${text}`, state: s })
const upTo = (n: number) => OUT.slice(0, n)

export const steps: Step[] = [
  {
    title: 'Three copies of one file',
    caption:
      'After a commit, app.txt exists three times: in the folder, in the index and in the commit HEAD points to. ls-files -s lists the index: mode, blob id, stage, name.',
    line: 7,
    cols: [[folder('a b', 'safe')], [index('a b')], [head('a b')]],
    out: upTo(5),
  },
  {
    title: 'Edit: folder ≠ index',
    caption:
      'The second line becomes B. git status compares twice. Its second column compares the index with the folder: M, modified, not staged.',
    line: 11,
    cols: [[folder('a B', 'risk'), status(' M')], [index('a b')], [head('a b')]],
    out: upTo(7),
  },
  {
    title: 'add copies into the index',
    caption:
      'git add stores the new content as a blob and points the index at it. Now the first column, HEAD compared with the index, says M: a change staged for the next commit.',
    line: 15,
    cols: [[folder('a B', 'safe'), status('M ')], [index('a B', 'focus')], [head('a b')]],
    out: upTo(10),
  },
  {
    title: 'Edit again: MM',
    caption:
      'Change the first line too. Now all three copies differ: HEAD has a b, the index a B, the folder A B. Status shows both columns: M staged, M not staged.',
    line: 20,
    cols: [[folder('A B', 'risk'), status('MM')], [index('a B', 'risk')], [head('a b')]],
    out: upTo(12),
  },
  {
    title: 'git diff: index vs folder',
    caption:
      'Plain git diff shows only what you haven\u2019t staged: a became A. The staged change to the second line isn\u2019t in it, which surprises people who read diff as "everything I changed".',
    line: 23,
    cols: [[folder('A B', 'focus'), status('MM')], [index('a B', 'focus')], [head('a b')]],
    out: upTo(15),
  },
  {
    title: 'git diff --staged: HEAD vs index',
    caption:
      '--staged (or --cached) shows the other comparison: exactly what the next commit will contain. Here, only b became B.',
    line: 24,
    cols: [[folder('A B', 'risk'), status('MM')], [index('a B', 'focus')], [head('a b', 'focus')]],
    out: upTo(18),
  },
  {
    title: 'Commit takes the index',
    caption:
      'git commit writes a tree from the index, not from the folder. The new commit changes b to B and nothing else. The first line\u2019s A is not in it.',
    line: 28,
    cols: [[folder('A B', 'risk'), status('MM')], [index('a B', 'safe')], [head('a B', 'focus')]],
    out: upTo(22),
  },
  {
    title: 'What was left behind',
    caption:
      'After the commit HEAD and the index match, so the first column is empty. The second still says M: A is only in the folder. Review git diff --staged before you commit.',
    line: 29,
    cols: [[folder('A B', 'risk'), status(' M')], [index('a B', 'safe')], [head('a B')]],
    out: OUT,
  },
]
