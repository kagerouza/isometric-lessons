import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run on real Linux (`node scripts/check-shell-lesson.mjs src/lessons/shell/permissions --linux`: bash on GitHub
 * Actions Ubuntu as an ordinary user, a fresh empty folder). Output copied verbatim; identical over three runs.
 * Git Bash can't show this lesson: chmod does nothing there.
 */
export const code = `# New files: 666 minus the umask. Folders: 777.
umask
touch notes.txt
mkdir logs
stat -c '%A %n' notes.txt logs

# A script without the executable bit.
printf '#!/bin/bash\\necho hi\\n' > deploy.sh
./deploy.sh
bash deploy.sh
chmod +x deploy.sh
./deploy.sh
stat -c '%A %n' deploy.sh

# The owner may write, but not read.
echo sk_live_42 > key.txt
chmod 200 key.txt
cat key.txt
chmod 600 key.txt
stat -c '%A %n' key.txt

# 777: every user may change the script.
chmod 777 deploy.sh
stat -c '%A %n' deploy.sh

# A stricter umask for new files.
umask 077
touch private.txt
stat -c '%A %n' private.txt`

/**
 * A plate in the scene. focus: the command or file in focus · held: a file or mode at rest · ok: allowed, the fix ·
 * cost: denied or too open · idle: not used. `alert` rings it.
 */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** The command or file in focus and its mode. */
  file: Plate[]
  /** The rule the kernel applies. */
  check: Plate[]
  /** What came back. */
  result: Plate[]
}

const OUT = [
  '0022',
  '-rw-r--r-- notes.txt',
  'drwxr-xr-x logs',
  'script.sh: line 9: ./deploy.sh: Permission denied',
  'hi',
  'hi',
  '-rwxr-xr-x deploy.sh',
  'cat: key.txt: Permission denied',
  '-rw------- key.txt',
  '-rwxrwxrwx deploy.sh',
  '-rw------- private.txt',
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state'], alert = false): Plate => ({ id, label, state, alert })
const denied = p('r-denied', 'denied', 'cost', true)
const hi = p('r-hi', 'hi', 'ok')

export const steps: Step[] = [
  {
    title: 'The umask takes bits away',
    caption:
      'A new file starts from 666 (read and write for everyone) and a folder from 777. The umask removes bits from that. 022 removes write for group and others.',
    line: 2,
    file: [p('f-umask', 'umask 0022', 'focus')],
    check: [p('c-file', 'file 666 - 022', 'held'), p('c-dir', 'dir 777 - 022', 'held')],
    result: [],
    out: upTo(1),
  },
  {
    title: 'Reading a mode string',
    caption:
      'After the type letter come three triplets: owner, group, others. notes.txt is rw- r-- r--: you may write it, everyone may read it. The folder also has x, which lets you enter it.',
    line: 5,
    file: [p('f-notes', 'notes.txt', 'focus'), p('f-logs', 'logs/', 'held')],
    check: [p('c-file', 'file 666 - 022', 'held'), p('c-dir', 'dir 777 - 022', 'held')],
    result: [p('r-notes', '-rw-r--r--', 'ok'), p('r-logs', 'drwxr-xr-x', 'ok')],
    out: upTo(3),
  },
  {
    title: 'No x, no run',
    caption:
      'deploy.sh is a valid script, but ./deploy.sh asks the kernel to run the file itself, and that needs the x bit. It has none, so: Permission denied.',
    line: 9,
    file: [p('f-deploy', './deploy.sh', 'focus'), p('f-mode', '-rw-r--r--', 'held')],
    check: [p('c-x', 'owner x? no', 'cost')],
    result: [denied],
    out: upTo(4),
  },
  {
    title: 'bash only needs to read it',
    caption:
      'bash deploy.sh works: here the program being run is bash, and it only reads the file like any text. The x bit matters only when the file itself is executed.',
    line: 10,
    file: [p('f-deploy', 'bash deploy.sh', 'focus'), p('f-mode', '-rw-r--r--', 'held')],
    check: [p('c-r', 'owner r? yes', 'ok')],
    result: [hi],
    out: upTo(5),
  },
  {
    title: 'chmod +x',
    caption: 'chmod +x adds the executable bit, and now ./deploy.sh runs. This is the usual fix for a script that says Permission denied in CI.',
    line: 12,
    file: [p('f-deploy', './deploy.sh', 'focus'), p('f-mode', '-rwxr-xr-x', 'held')],
    check: [p('c-x', 'owner x? yes', 'ok')],
    result: [hi],
    out: upTo(6),
  },
  {
    title: '+x follows the umask',
    caption:
      'Plain +x adds x where the umask allows it: owner, group and others, but write stays with you. rwxr-xr-x is the normal mode for a script.',
    line: 13,
    file: [p('f-deploy', 'deploy.sh', 'focus')],
    check: [p('c-x', '+x minus 022', 'held')],
    result: [p('r-mode', '-rwxr-xr-x', 'ok')],
    out: upTo(7),
  },
  {
    title: 'Even the owner is refused',
    caption:
      'chmod 200 leaves the owner write but not read. The kernel checks the triplet that applies to you, the owner’s, and it has no r. Owning a file doesn’t skip the check.',
    line: 18,
    file: [p('f-key', 'cat key.txt', 'focus'), p('f-mode', '--w-------', 'held')],
    check: [p('c-r', 'owner r? no', 'cost')],
    result: [denied],
    out: upTo(8),
  },
  {
    title: '600 for secrets',
    caption:
      '600 is rw- for the owner and nothing for anyone else. Digits are r=4, w=2, x=1 added up per triplet. SSH refuses private keys that are more open than this.',
    line: 20,
    file: [p('f-key', 'key.txt', 'focus')],
    check: [p('c-600', '6=rw 0 0', 'ok')],
    result: [p('r-mode', '-rw-------', 'ok')],
    out: upTo(9),
  },
  {
    title: '777 opens it to everyone',
    caption:
      '777 gives every account on the machine read, write and run. Any other user or service could rewrite deploy.sh, and the next person to run it runs their code.',
    line: 24,
    file: [p('f-deploy', 'deploy.sh', 'focus')],
    check: [p('c-o', 'others: rwx', 'cost', true)],
    result: [p('r-mode', '-rwxrwxrwx', 'cost')],
    out: upTo(10),
  },
  {
    title: 'A stricter umask',
    caption:
      'umask 077 takes everything away from group and others, so new files start private. Set it in scripts that write keys or tokens, before the file exists.',
    line: 29,
    file: [p('f-umask', 'umask 077', 'focus'), p('f-private', 'private.txt', 'held')],
    check: [p('c-file', 'file 666 - 077', 'ok')],
    result: [p('r-mode', '-rw-------', 'ok')],
    out: OUT,
  },
]
