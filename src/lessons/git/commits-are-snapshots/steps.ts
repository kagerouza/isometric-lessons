import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real git (`node scripts/check-git-lesson.mjs src/lessons/git/commits-are-snapshots`): a fresh temporary
 * repo, fixed name and clock, so every id is the same on every run. Output copied verbatim; identical over three runs.
 * abbr() cuts 40-character ids to 7 so the lines fit; tabs in tree listings are git's own.
 */
export const code = `abbr() { sed -E 's/([0-9a-f]{7})[0-9a-f]{33}/\\1/'; }
git init -q
echo 'hello' > a.txt
echo 'v1' > b.txt
git add .
git commit -q -m "first"
git rev-parse --short HEAD

# A commit: a tree, who, when, a message.
git cat-file -p HEAD | abbr

# The tree: modes, types, ids and names.
git cat-file -p HEAD^{tree} | abbr

# Change b.txt only, commit again.
echo 'v2' > b.txt
git commit -q -am "second"
git cat-file -p HEAD | abbr | head -2

# a.txt's blob is reused; only b.txt is new.
git cat-file -p HEAD^{tree} | abbr

# No diff is stored: show works it out.
git show --format=%h --stat HEAD

# A rename is just a new tree.
git mv b.txt c.txt
git commit -q -m "rename"
git rev-parse --short HEAD^{tree}
git cat-file -p HEAD^{tree} | abbr
git show --format=%h --stat HEAD`

const OUT = [
  '$ git init -q',
  '$ git add .',
  '$ git commit -q -m "first"',
  '$ git rev-parse --short HEAD',
  '79c45a3',
  '$ git cat-file -p HEAD | abbr',
  'tree 2b68300',
  'author Ana <ana@example.com> 1767225780 +0000',
  'committer Ana <ana@example.com> 1767225780 +0000',
  '',
  'first',
  '$ git cat-file -p HEAD^{tree} | abbr',
  '100644 blob ce01362\ta.txt',
  '100644 blob 626799f\tb.txt',
  '$ git commit -q -am "second"',
  '$ git cat-file -p HEAD | abbr | head -2',
  'tree 6236cad',
  'parent 79c45a3',
  '$ git cat-file -p HEAD^{tree} | abbr',
  '100644 blob ce01362\ta.txt',
  '100644 blob 8c1384d\tb.txt',
  '$ git show --format=%h --stat HEAD',
  '47b791f',
  '',
  ' b.txt | 2 +-',
  ' 1 file changed, 1 insertion(+), 1 deletion(-)',
  '$ git mv b.txt c.txt',
  '$ git commit -q -m "rename"',
  '$ git rev-parse --short HEAD^{tree}',
  '49dc6af',
  '$ git cat-file -p HEAD^{tree} | abbr',
  '100644 blob ce01362\ta.txt',
  '100644 blob 8c1384d\tc.txt',
  '$ git show --format=%h --stat HEAD',
  '9686546',
  '',
  ' b.txt => c.txt | 0',
  ' 1 file changed, 0 insertions(+), 0 deletions(-)',
]

/** A plate on one of the three pads. focus: this step's object · stored: at rest · safe: reused, unchanged. */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'stored' | 'safe' | 'risk' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** commits, trees, blobs */
  cols: [Plate[], Plate[], Plate[]]
}

type S = Plate['state']
const c1 = (s: S = 'stored'): Plate => ({ id: '79c45a3', label: '79c45a3 first', state: s })
const c2 = (s: S = 'stored'): Plate => ({ id: '47b791f', label: '47b791f second', state: s })
const c3 = (s: S = 'stored'): Plate => ({ id: '9686546', label: '9686546 rename', state: s })
const t1 = (s: S = 'stored'): Plate => ({ id: '2b68300', label: 'tree 2b68300', state: s })
const t2 = (s: S = 'stored'): Plate => ({ id: '6236cad', label: 'tree 6236cad', state: s })
const t3 = (s: S = 'stored'): Plate => ({ id: '49dc6af', label: 'tree 49dc6af', state: s })
const hello = (s: S = 'stored'): Plate => ({ id: 'ce01362', label: 'ce01362 hello', state: s })
const v1 = (s: S = 'stored'): Plate => ({ id: '626799f', label: '626799f v1', state: s })
const v2 = (s: S = 'stored'): Plate => ({ id: '8c1384d', label: '8c1384d v2', state: s })
const upTo = (n: number) => OUT.slice(0, n)

export const steps: Step[] = [
  {
    title: 'The first commit',
    caption:
      'Two files, added and committed. rev-parse prints the new commit\u2019s id, 79c45a3. Like a blob, a commit is an object named by the hash of what it holds.',
    line: 7,
    cols: [[c1('focus')], [t1()], [hello(), v1()]],
    out: upTo(5),
  },
  {
    title: 'A commit is a short text',
    caption:
      'cat-file shows all of it: the id of one tree, the author and committer with a timestamp, and the message. No parent line: this is the first commit. No files and no diff.',
    line: 10,
    cols: [[c1('focus')], [t1('focus')], [hello(), v1()]],
    out: upTo(11),
  },
  {
    title: 'The tree holds the names',
    caption:
      'The tree is the folder: one line per entry with its mode, type, blob id and file name. The names the blobs lacked live here. Together they are the whole project at that moment.',
    line: 13,
    cols: [[c1()], [t1('focus')], [hello('focus'), v1('focus')]],
    out: upTo(14),
  },
  {
    title: 'A second commit',
    caption:
      'b.txt changes and is committed. The new commit names a new tree, 6236cad, and a parent: 79c45a3, the first commit. The parent line is what makes the history a chain.',
    line: 18,
    cols: [
      [c2('focus'), c1()],
      [t2('focus'), t1()],
      [v2('focus'), hello(), v1()],
    ],
    out: upTo(18),
  },
  {
    title: 'Unchanged files are reused',
    caption:
      'The new tree lists every file again, but a.txt has the same content, so the same blob ce01362. Only b.txt\u2019s new content was stored. A snapshot of everything costs only what changed.',
    line: 21,
    cols: [
      [c2(), c1()],
      [t2('focus'), t1()],
      [v2('focus'), hello('safe'), v1()],
    ],
    out: upTo(21),
  },
  {
    title: 'The diff is worked out',
    caption:
      'No commit stores a diff. git show compares the two trees: a.txt has the same id on both sides and is skipped; b.txt points to 626799f, then 8c1384d, so git diffs those two blobs.',
    line: 24,
    cols: [
      [c2('focus'), c1('focus')],
      [t2(), t1()],
      [v2('focus'), hello('safe'), v1('focus')],
    ],
    out: upTo(26),
  },
  {
    title: 'A rename stores nothing new',
    caption:
      'git mv and a commit make a third tree, 49dc6af. It lists the same two blobs, one under a new name. No new blob, and nothing in the commit says "renamed".',
    line: 30,
    cols: [
      [c3('focus'), c2(), c1()],
      [t3('focus'), t2(), t1()],
      [v2('safe'), hello('safe'), v1()],
    ],
    out: upTo(33),
  },
  {
    title: 'Renames are a guess',
    caption:
      'git show reports b.txt => c.txt because one name disappeared and another appeared with the same blob. Rename detection runs on demand, every time you look.',
    line: 31,
    cols: [
      [c3('focus'), c2(), c1()],
      [t3(), t2('focus'), t1()],
      [v2('focus'), hello('safe'), v1()],
    ],
    out: upTo(38),
  },
  {
    title: 'Snapshots, linked by parents',
    caption:
      'Every commit names a complete tree and its parent. Diffs, renames and "what changed" are all computed from those snapshots when you ask.',
    line: 31,
    cols: [
      [c3('focus'), c2(), c1()],
      [t3(), t2(), t1()],
      [v2(), hello(), v1()],
    ],
    out: OUT,
  },
]
