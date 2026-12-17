import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real git (`node scripts/check-git-lesson.mjs src/lessons/git/packs-and-gc`): a fresh temporary repo, fixed
 * name and clock, so every id is the same on every run. Output copied verbatim; identical over three runs
 * (Git 2.56). Pack file names are cut to pack.idx / pack.pack / pack.rev.
 */
export const code = `deltas() {
  git verify-pack -v .git/objects/pack/*.idx |
    grep -c ' blob .* [0-9a-f]\\{40\\}$'
}
git init -q
seq 1 2000 > big.txt
git add big.txt
git commit -q -m "v1"
for i in 2 3 4; do
  echo "line $i" >> big.txt
  git commit -q -am "v$i"
done

# 12 loose objects, each compressed on its own.
git count-objects -v | grep -E '^(count|in-pack)'

# gc packs them into one file and an index.
git gc -q
git count-objects -v | grep -E '^(count|in-pack)'
ls .git/objects/pack | sed 's/-[0-9a-f]*//'
echo "stored as deltas: $(deltas)"

# Drop the last commit: no branch reaches it.
id=$(git rev-parse --short HEAD)
git reset -q --hard HEAD~1
git gc -q
git cat-file -t $id

# Expire the reflog, prune now: it is gone.
git reflog expire --expire=now --all
git gc -q --prune=now
git cat-file -t $id
git count-objects -v | grep -E '^(count|in-pack)'`

const OUT = [
  '$ git init -q',
  '$ git add big.txt',
  '$ git commit -q -m "v1"',
  "$ git count-objects -v | grep -E '^(count|in-pack)'",
  'count: 12',
  'in-pack: 0',
  '$ git gc -q',
  "$ git count-objects -v | grep -E '^(count|in-pack)'",
  'count: 0',
  'in-pack: 12',
  "$ ls .git/objects/pack | sed 's/-[0-9a-f]*//'",
  'pack.idx',
  'pack.pack',
  'pack.rev',
  '$ echo "stored as deltas: $(deltas)"',
  'stored as deltas: 3',
  '$ git reset -q --hard HEAD~1',
  '$ git gc -q',
  '$ git cat-file -t $id',
  'commit',
  '$ git reflog expire --expire=now --all',
  '$ git gc -q --prune=now',
  '$ git cat-file -t $id',
  'fatal: Not a valid object name a20a1f7',
  "$ git count-objects -v | grep -E '^(count|in-pack)'",
  'count: 0',
  'in-pack: 9',
]

/** A plate on one of the three pads. focus: this step · stored: at rest in .git · safe: a ref keeping something
 * alive · risk: reachable only through the reflog · idle: gone or empty. */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'stored' | 'safe' | 'risk' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** loose, pack, dropped */
  cols: [Plate[], Plate[], Plate[]]
}

type S = Plate['state']
const loose = (n: number, s: S = 'stored'): Plate => ({ id: 'loose', label: `${n} loose`, state: s })
const pack = (n: number, s: S = 'stored'): Plate => ({ id: 'pack', label: `pack.pack: ${n}`, state: s })
const idx = (s: S = 'stored'): Plate => ({ id: 'idx', label: 'pack.idx', state: s })
const rev = (s: S = 'stored'): Plate => ({ id: 'rev', label: 'pack.rev', state: s })
const deltas = (s: S = 'stored'): Plate => ({ id: 'deltas', label: '3 deltas', state: s })
const commit = (s: S, alert = false): Plate => ({ id: 'a20a1f7', label: 'commit a20a1f7', state: s, alert })
const reflog = (s: S): Plate => ({ id: 'reflog', label: 'reflog HEAD@{1}', state: s })
const upTo = (n: number) => OUT.slice(0, n)

export const steps: Step[] = [
  {
    title: 'Twelve loose objects',
    caption:
      'Four commits of a 2000-line file: 4 commits, 4 trees, 4 blobs. Each is a separate zlib-compressed file, so every version of big.txt is stored in full.',
    line: 15,
    cols: [[loose(12, 'focus')], [], []],
    out: upTo(6),
  },
  {
    title: 'gc packs them',
    caption:
      'git gc moves every reachable object into one pack file. No loose objects are left; all 12 are in the pack. Git also does this on its own from time to time (gc --auto).',
    line: 19,
    cols: [[loose(0, 'idle')], [pack(12, 'focus')], []],
    out: upTo(10),
  },
  {
    title: 'A pack and its index',
    caption:
      'pack.pack holds the objects back to back; pack.idx maps each id to where it starts, so a lookup is a search in a sorted table. pack.rev, the reverse index, maps a position back to its id.',
    line: 20,
    cols: [[loose(0, 'idle')], [pack(12), idx('focus'), rev('focus')], []],
    out: upTo(14),
  },
  {
    title: 'Versions stored as deltas',
    caption:
      'Inside a pack, git stores similar objects as a delta from another: three of the four versions of big.txt are a few bytes of "copy that, add this line". Snapshots on top, deltas underneath.',
    line: 21,
    cols: [[loose(0, 'idle')], [pack(12), idx(), rev(), deltas('focus')], []],
    out: upTo(16),
  },
  {
    title: 'Drop a commit',
    caption:
      'reset --hard HEAD~1 moves main back one commit. a20a1f7 is no longer reachable from any branch. The reflog still has an entry for it: HEAD@{1}, where HEAD was a moment ago.',
    line: 25,
    cols: [[loose(0, 'idle')], [pack(12), idx(), rev(), deltas()], [commit('risk', true), reflog('safe')]],
    out: upTo(17),
  },
  {
    title: 'gc keeps it',
    caption:
      'gc doesn\u2019t delete what the reflog points to, so cat-file still finds the commit. This is the safety net that makes most "lost" work recoverable for weeks.',
    line: 27,
    cols: [[loose(0, 'idle')], [pack(12), idx(), rev(), deltas()], [commit('focus', true), reflog('safe')]],
    out: upTo(20),
  },
  {
    title: 'Expire the reflog',
    caption:
      'reflog expire --expire=now --all deletes every reflog entry. Nothing refers to a20a1f7 any more: not a branch, not a tag, not the reflog.',
    line: 30,
    cols: [[loose(0, 'idle')], [pack(12), idx(), rev(), deltas()], [commit('risk', true)]],
    out: upTo(21),
  },
  {
    title: 'Pruned',
    caption:
      'A plain gc would move it into a cruft pack and keep it for the two-week grace period. --prune=now skips the wait: the commit is really gone, and cat-file can\u2019t find it.',
    line: 32,
    cols: [[loose(0, 'idle')], [pack(9, 'focus'), idx(), rev(), deltas()], [commit('idle', true)]],
    out: upTo(24),
  },
  {
    title: 'Nine objects left',
    caption:
      'The dropped commit, its tree and its blob are gone: 9 objects remain, all packed. Deleting work for real takes three deliberate steps; by default git keeps it.',
    line: 33,
    cols: [[loose(0, 'idle')], [pack(9), idx(), rev(), deltas()], []],
    out: OUT,
  },
]
