import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real git (`node scripts/check-git-lesson.mjs src/lessons/git/reflog-recovery`): a fresh temporary repo,
 * fixed name and clock, so every id is the same on every run. Output copied verbatim; identical over three runs.
 * The fsck line is cut to "dangling commit" and a 7-character id.
 */
export const code = `git init -q
for v in one two three; do
  echo "$v" > app.txt
  git add app.txt
  git commit -q -m "$v"
done
git log --oneline

# "Undo the last commit": HEAD~2 goes too far.
git reset -q --hard HEAD~2
git log --oneline

# The reflog: every place HEAD has been.
git reflog

# Put main back where it was a step ago.
git reset -q --hard HEAD@{1}
git log --oneline

# Work in progress, stashed, then dropped.
echo 'wip' >> app.txt
git stash -q
git stash drop -q
git status -s | wc -l

# fsck finds commits nothing points to.
lost=$(git fsck --no-reflogs | grep commit)
echo "$lost" | cut -c1-23
git stash apply -q \${lost##* }
git diff -U0 | tail -1

# Never added: git never had a copy.
echo 'notes' > notes.txt
rm notes.txt
git fsck --no-reflogs | grep -c blob`

const OUT = [
  '$ git init -q',
  '$ git log --oneline',
  'ce5f897 three',
  'c45087d two',
  '2dda117 one',
  '$ git reset -q --hard HEAD~2',
  '$ git log --oneline',
  '2dda117 one',
  '$ git reflog',
  '2dda117 HEAD@{0}: reset: moving to HEAD~2',
  'ce5f897 HEAD@{1}: commit: three',
  'c45087d HEAD@{2}: commit: two',
  '2dda117 HEAD@{3}: commit (initial): one',
  '$ git reset -q --hard HEAD@{1}',
  '$ git log --oneline',
  'ce5f897 three',
  'c45087d two',
  '2dda117 one',
  '$ git stash -q',
  '$ git stash drop -q',
  '$ git status -s | wc -l',
  '0',
  '$ echo "$lost" | cut -c1-23',
  'dangling commit 3f8aaa7',
  '$ git stash apply -q ${lost##* }',
  '$ git diff -U0 | tail -1',
  '+wip',
  '$ git fsck --no-reflogs | grep -c blob',
  '0',
]

/** A plate on one of the three pads. focus: this step · stored: at rest · safe: a ref, or work that is safe ·
 * risk: reachable only through the reflog or fsck · idle: nothing git can recover. */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'stored' | 'safe' | 'risk' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** branch and folder, reflog, commits */
  cols: [Plate[], Plate[], Plate[]]
}

type S = Plate['state']
const main = (id: string, s: S = 'safe'): Plate => ({ id: 'main', label: `main → ${id}`, state: s })
const three = (s: S = 'stored', alert = false): Plate => ({ id: 'ce5f897', label: 'ce5f897 three', state: s, alert })
const two = (s: S = 'stored', alert = false): Plate => ({ id: 'c45087d', label: 'c45087d two', state: s, alert })
const one = (s: S = 'stored'): Plate => ({ id: '2dda117', label: '2dda117 one', state: s })
const wip = (s: S, alert = false): Plate => ({ id: '3f8aaa7', label: 'wip 3f8aaa7', state: s, alert })
const log = (n: number, what: string, s: S = 'stored', key = what): Plate => ({
  id: `log-${key}`,
  label: `HEAD@{${n}} ${what}`,
  state: s,
})
const COMMITS = [three(), two(), one()]
const upTo = (n: number) => OUT.slice(0, n)

export const steps: Step[] = [
  {
    title: 'Three commits',
    caption:
      'main points to three, whose parent is two, whose parent is one. Every time HEAD moves, git also writes a line to the reflog, quietly.',
    line: 7,
    cols: [[main('ce5f897')], [], COMMITS],
    out: upTo(5),
  },
  {
    title: 'One reset too far',
    caption:
      'The plan was to undo one commit; HEAD~2 undid two. main now points to one, and log shows only that. three and two look deleted, along with their changes.',
    line: 11,
    cols: [[main('2dda117', 'focus')], [], [three('risk', true), two('risk', true), one()]],
    out: upTo(8),
  },
  {
    title: 'The reflog remembers',
    caption:
      'git reflog lists where HEAD has been, newest first. HEAD@{1}, one move ago, is ce5f897: the commit that looked lost. The commits were never touched, only main moved.',
    line: 14,
    cols: [
      [main('2dda117')],
      [log(0, 'reset'), log(1, 'three', 'focus'), log(2, 'two'), log(3, 'one')],
      [three('risk', true), two('risk', true), one()],
    ],
    out: upTo(13),
  },
  {
    title: 'Move main back',
    caption:
      'reset --hard HEAD@{1} points main back at ce5f897, and log shows all three again. git branch rescue HEAD@{1} would work too, without touching main.',
    line: 18,
    cols: [
      [main('ce5f897', 'focus')],
      [log(0, 'reset', 'stored', 'reset2'), log(1, 'reset'), log(2, 'three'), log(3, 'two')],
      [three('safe'), two('safe'), one()],
    ],
    out: upTo(18),
  },
  {
    title: 'A stash, dropped',
    caption:
      'Work in progress is stashed, then the stash is dropped by mistake. The folder is clean. A stash is a commit, but HEAD never moved to it, so HEAD\u2019s reflog doesn\u2019t list it.',
    line: 24,
    cols: [
      [main('ce5f897')],
      [log(0, 'reset', 'stored', 'reset2'), log(1, 'reset'), log(2, 'three'), log(3, 'two')],
      [wip('risk', true), ...COMMITS],
    ],
    out: upTo(22),
  },
  {
    title: 'fsck finds it',
    caption:
      'git fsck walks every object and reports commits that nothing points to as "dangling". --no-reflogs counts reflog entries as no reference, so recent losses show up too.',
    line: 28,
    cols: [
      [main('ce5f897')],
      [log(0, 'reset', 'stored', 'reset2'), log(1, 'reset'), log(2, 'three'), log(3, 'two')],
      [wip('focus', true), ...COMMITS],
    ],
    out: upTo(24),
  },
  {
    title: 'Apply it again',
    caption:
      'stash apply takes the commit id and puts the change back: the wip line is in app.txt again. Anything git stored, as a commit, a stash or even a blob from git add, can be found this way.',
    line: 30,
    cols: [
      [main('ce5f897'), { id: 'app', label: 'app.txt: +wip', state: 'safe' }],
      [log(0, 'reset', 'stored', 'reset2'), log(1, 'reset'), log(2, 'three'), log(3, 'two')],
      [wip('safe'), ...COMMITS],
    ],
    out: upTo(27),
  },
  {
    title: 'What can\u2019t come back',
    caption:
      'notes.txt was never added, so git never had a copy: fsck finds no dangling blob. The reflog and fsck can only return what git stored. Commit or stash before risky commands.',
    line: 35,
    cols: [
      [
        main('ce5f897'),
        { id: 'app', label: 'app.txt: +wip', state: 'safe' },
        { id: 'notes', label: 'notes.txt', state: 'idle', alert: true },
      ],
      [log(0, 'reset', 'stored', 'reset2'), log(1, 'reset'), log(2, 'three'), log(3, 'two')],
      [wip('safe'), ...COMMITS],
    ],
    out: OUT,
  },
]
