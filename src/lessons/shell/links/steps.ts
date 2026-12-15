import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run on real Linux (`node scripts/check-shell-lesson.mjs src/lessons/shell/links --linux`: bash on GitHub Actions
 * Ubuntu, a fresh empty folder). Output copied verbatim; identical over three runs. Git Bash can't show this lesson:
 * there ln -s quietly makes a copy. Inode numbers change per run, so `same` prints only whether two match.
 */
export const code = `same() {
  a=$(stat -c %i "$1"); b=$(stat -c %i "$2")
  [ "$a" = "$b" ] && r=yes || r=no
  echo "$1 $2 same inode: $r"
}
echo v1 > app.txt
ln app.txt hard.txt
ln -s app.txt soft.txt
same app.txt hard.txt
same app.txt soft.txt
readlink soft.txt
stat -c '%h names: %n' app.txt

# Write through one name, read the others.
echo v2 > app.txt
cat hard.txt soft.txt

# Delete the original name.
rm app.txt
cat hard.txt
cat soft.txt

# Deploys: releases and a current symlink.
mkdir -p releases/1 releases/2
echo v1 > releases/1/app
echo v2 > releases/2/app
ln -s releases/1 current
cat current/app
ln -sf releases/2 current
cat current/app
ls releases/1
ln -sfn releases/2 current
cat current/app

# Atomic: make the new link, then rename it.
ln -s releases/1 current.tmp
mv -T current.tmp current
readlink current`

/**
 * A plate in the scene. focus: the name or command in focus · held: a name or inode at rest · ok: read as meant, the
 * fix · cost: dangling, wrong place, wrong release · idle: gone. `alert` rings it.
 */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** Directory entries: names, and symlinks with the path they hold. */
  names: Plate[]
  /** The files themselves. */
  inodes: Plate[]
  /** What reading through a name printed. */
  read: Plate[]
}

const OUT = [
  'app.txt hard.txt same inode: yes',
  'app.txt soft.txt same inode: no',
  'app.txt',
  '2 names: app.txt',
  'v2',
  'v2',
  'v2',
  'cat: soft.txt: No such file or directory',
  'v1',
  'v1',
  '2',
  'app',
  'v2',
  'releases/1',
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state'], alert = false): Plate => ({ id, label, state, alert })
const app = (s: Plate['state'] = 'held') => p('n-app', 'app.txt', s)
const hard = (s: Plate['state'] = 'held') => p('n-hard', 'hard.txt', s)
const soft = (s: Plate['state'] = 'held') => p('n-soft', 'soft→app.txt', s)
const inoA = (v: string, s: Plate['state'] = 'held') => p('i-a', `inode A: ${v}`, s)
const inoB = (s: Plate['state'] = 'held') => p('i-b', 'inode B: a path', s)
const cur = (to: string, s: Plate['state'] = 'held') => p('n-cur', `current→${to}`, s)
const rel1 = (s: Plate['state'] = 'held') => p('i-r1', 'releases/1: v1', s)
const rel2 = (s: Plate['state'] = 'held') => p('i-r2', 'releases/2: v2', s)

export const steps: Step[] = [
  {
    title: 'A hard link is a second name',
    caption:
      'A file’s data lives in an inode; a folder only maps names to inodes. ln adds a second name for the same inode. app.txt and hard.txt are equal: neither is the original.',
    line: 9,
    names: [app(), hard('focus'), soft()],
    inodes: [inoA('v1')],
    read: [p('r-same', 'same: yes', 'ok')],
    out: upTo(1),
  },
  {
    title: 'A symlink is a file holding a path',
    caption:
      'ln -s makes a new, tiny file whose content is the text app.txt. It has its own inode. Opening it makes the kernel follow that path.',
    line: 10,
    names: [app(), hard(), soft('focus')],
    inodes: [inoA('v1'), inoB('focus')],
    read: [p('r-same', 'same: no', 'held')],
    out: upTo(2),
  },
  {
    title: 'readlink and the name count',
    caption:
      'readlink prints the path the symlink holds. stat shows the inode has 2 names: the link count. The symlink doesn’t count, it isn’t a name for this inode.',
    line: 12,
    names: [app('focus'), hard(), soft()],
    inodes: [inoA('v1', 'focus'), inoB()],
    read: [p('r-path', 'app.txt', 'held'), p('r-count', '2 names', 'ok')],
    out: upTo(4),
  },
  {
    title: 'Write through one name',
    caption: 'Writing v2 through app.txt changes the inode. Both other names see it: hard.txt is the same inode, soft.txt leads to it by path.',
    line: 16,
    names: [app('focus'), hard(), soft()],
    inodes: [inoA('v2', 'focus'), inoB()],
    read: [p('r-hard', 'hard.txt: v2', 'ok'), p('r-soft', 'soft.txt: v2', 'ok')],
    out: upTo(6),
  },
  {
    title: 'rm removes a name, not the file',
    caption:
      'rm deletes the name app.txt. The inode still has one name, hard.txt, so its data stays. The disk is freed only when the last name and the last open handle are gone.',
    line: 20,
    names: [hard('focus'), soft()],
    inodes: [inoA('v2'), inoB()],
    read: [p('r-hard', 'hard.txt: v2', 'ok')],
    out: upTo(7),
  },
  {
    title: 'The symlink now dangles',
    caption:
      'soft.txt still holds the path app.txt, and nothing has that name any more. cat follows the path and finds nothing. The link exists, its target doesn’t.',
    line: 21,
    names: [hard(), soft('focus')],
    inodes: [inoA('v2'), inoB()],
    read: [p('r-soft', 'no such file', 'cost', true)],
    out: upTo(8),
  },
  {
    title: 'Releases and a current link',
    caption:
      'A common deploy layout: each release in its own folder, and a symlink called current that the server runs from. Switching release means pointing current somewhere else.',
    line: 28,
    names: [cur('1', 'focus')],
    inodes: [rel1('focus'), rel2()],
    read: [p('r-app', 'current/app: v1', 'ok')],
    out: upTo(9),
  },
  {
    title: 'ln -sf goes inside the old release',
    caption:
      'Without -n, ln treats current as the folder it points to, and makes the new link inside it: releases/1/2. current still points to release 1. The deploy silently did nothing.',
    line: 31,
    names: [cur('1', 'cost')],
    inodes: [rel1(), p('i-stray', 'releases/1/2', 'cost', true), rel2()],
    read: [p('r-app', 'current/app: v1', 'cost')],
    out: upTo(12),
  },
  {
    title: 'ln -sfn replaces the link',
    caption:
      '-n makes ln treat current as the link itself, so it is replaced and v2 is served. It works by deleting the old link, then creating the new one: for a moment there is no current.',
    line: 33,
    names: [cur('2', 'focus')],
    inodes: [rel1(), rel2('focus')],
    read: [p('r-app', 'current/app: v2', 'ok')],
    out: upTo(13),
  },
  {
    title: 'Atomic: rename over it',
    caption:
      'Make the new link under a temporary name, then mv -T renames it over current. A rename is one atomic step, so every request sees either the old release or the new one. Here, a rollback.',
    line: 38,
    names: [cur('1', 'focus')],
    inodes: [rel1('focus'), rel2()],
    read: [p('r-path', 'releases/1', 'ok')],
    out: OUT,
  },
]
