import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real git (`node scripts/check-git-lesson.mjs src/lessons/git/three-way-merge`): a fresh temporary repo,
 * fixed names and clock, so every id is the same on every run. Output copied verbatim; identical over three runs.
 * merge.conflictStyle diff3 makes the conflict show the merge base's version too.
 */
export const code = `git init -q
git config merge.conflictStyle diff3
printf 'port=80\\nhost=a\\nuser=x\\nlog=off\\n' > a.cfg
git add a.cfg
git commit -q -m "base"
git switch -q -c ben
sed -i 's/port=80/port=8080/' a.cfg
as Ben git commit -q -am "port 8080"
git switch -q main
sed -i 's/log=off/log=on/' a.cfg
git commit -q -am "log on"

# Each side changed a different line.
git merge-base main ben | cut -c1-7
git merge -q ben
cat a.cfg
git log --oneline --graph

# Now both change the same line.
git switch -q ben
sed -i 's/host=a/host=b/' a.cfg
as Ben git commit -q -am "host b"
git switch -q main
sed -i 's/host=a/host=c/' a.cfg
git commit -q -am "host c"
git merge ben
cat a.cfg

# You decide; the commit gets two parents.
printf 'port=8080\\nhost=c\\nuser=x\\nlog=on\\n' > a.cfg
git add a.cfg
git commit -q --no-edit
git cat-file -p HEAD | grep parent | cut -c1-14`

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

/** A plate on the front row: one line of a.cfg, as the branch checked out has it */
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
  '$ git config merge.conflictStyle diff3',
  '$ git add a.cfg',
  '$ git commit -q -m "base"',
  '$ git switch -q -c ben',
  '$ as Ben git commit -q -am "port 8080"',
  '$ git switch -q main',
  '$ git commit -q -am "log on"',
  '$ git merge-base main ben | cut -c1-7',
  'e30917f',
  '$ git merge -q ben',
  'Auto-merging a.cfg',
  '$ cat a.cfg',
  'port=8080',
  'host=a',
  'user=x',
  'log=on',
  '$ git log --oneline --graph',
  "*   e531030 Merge branch 'ben'",
  '|\\  ',
  '| * 13f91ba port 8080',
  '* | 0559c1e log on',
  '|/  ',
  '* e30917f base',
  '$ git switch -q ben',
  '$ as Ben git commit -q -am "host b"',
  '$ git switch -q main',
  '$ git commit -q -am "host c"',
  '$ git merge ben',
  'Auto-merging a.cfg',
  'CONFLICT (content): Merge conflict in a.cfg',
  'Automatic merge failed; fix conflicts and then commit the result.',
  '$ cat a.cfg',
  'port=8080',
  '<<<<<<< HEAD',
  'host=c',
  '||||||| 13f91ba',
  'host=a',
  '=======',
  'host=b',
  '>>>>>>> ben',
  'user=x',
  'log=on',
  '$ git add a.cfg',
  '$ git commit -q --no-edit',
  '$ git cat-file -p HEAD | grep parent | cut -c1-14',
  'parent d605f8a',
  'parent a61dd0d',
]
const upTo = (n: number) => OUT.slice(0, n)

const C = (id: string, col: number, lane: 0 | 1, state: Commit['state'] = 'rest'): Commit => ({ id, col, lane, state })
const base = (s?: Commit['state']) => C('e30917f', 0, 0, s)
const logOn = (s?: Commit['state']) => C('0559c1e', 1, 0, s)
const port = (s?: Commit['state']) => C('13f91ba', 1, 1, s)
const m1 = (s?: Commit['state']) => C('e531030', 2, 0, s)
const hostB = (s?: Commit['state']) => C('a61dd0d', 3, 1, s)
const hostC = (s?: Commit['state']) => C('d605f8a', 3, 0, s)
const m2 = (s?: Commit['state']) => C('d9d5d46', 4, 0, s)
const main = (at: string, state: Ref['state'] = 'branch'): Ref => ({ id: 'main', label: 'main', at, state })
const ben = (at: string, state: Ref['state'] = 'branch'): Ref => ({ id: 'ben', label: 'ben', at, state })
const P = (id: string, label: string, state: Plate['state'] = 'plain'): Plate => ({ id, label, state })
const file = (port: string, host: Plate, log: string, changed: string[] = []): Plate[] => [
  P('port', port, changed.includes('port') ? 'focus' : port === 'port=80' ? 'plain' : 'ok'),
  host,
  P('user', 'user=x'),
  P('log', log, changed.includes('log') ? 'focus' : log === 'log=off' ? 'plain' : 'ok'),
]
const L1: [string, string][] = [
  ['e30917f', '0559c1e'],
  ['e30917f', '13f91ba'],
]
const L2: [string, string][] = [...L1, ['0559c1e', 'e531030'], ['13f91ba', 'e531030']]

export const steps: Step[] = [
  {
    title: 'One file, one commit',
    caption: 'a.cfg has four settings, committed as "base" on main. Two people are about to change it on two branches.',
    line: 5,
    commits: [base('focus')],
    links: [],
    refs: [main('e30917f')],
    plates: file('port=80', P('host', 'host=a'), 'log=off'),
    out: upTo(4),
  },
  {
    title: 'Ben changes the port',
    caption:
      'On a branch called ben, Ben sets port=8080 and commits. The plates show the file as Ben\u2019s branch has it.',
    line: 8,
    commits: [base(), port('focus')],
    links: [['e30917f', '13f91ba']],
    refs: [main('e30917f'), ben('13f91ba', 'focus')],
    plates: file('port=8080', P('host', 'host=a'), 'log=off', ['port']),
    out: upTo(6),
  },
  {
    title: 'Ana turns logging on',
    caption:
      'Back on main, Ana changes a different line, log=on. Now each branch has a commit the other hasn\u2019t seen, and main\u2019s file still says port=80.',
    line: 11,
    commits: [base(), logOn('focus'), port()],
    links: L1,
    refs: [main('0559c1e', 'focus'), ben('13f91ba')],
    plates: file('port=80', P('host', 'host=a'), 'log=on', ['log']),
    out: upTo(8),
  },
  {
    title: 'Find the merge base',
    caption:
      'Git doesn\u2019t compare the two branches with each other. It finds their last shared commit, the merge base, and asks what each side changed since then.',
    line: 14,
    commits: [base('focus'), logOn(), port()],
    links: L1,
    refs: [main('0559c1e'), ben('13f91ba')],
    plates: file('port=8080', P('host', 'host=a'), 'log=on'),
    out: upTo(10),
  },
  {
    title: 'Take both changes',
    caption:
      'Ben changed only port, Ana changed only log, so each line has at most one change and git takes it. The result has both, with no question asked.',
    line: 16,
    commits: [base(), logOn(), port(), m1('focus')],
    links: L2,
    refs: [main('e531030', 'focus'), ben('13f91ba')],
    plates: file('port=8080', P('host', 'host=a'), 'log=on'),
    out: upTo(17),
  },
  {
    title: 'A commit with two parents',
    caption:
      'The merge commit points to both tips, so both lines of work are now part of main\u2019s history. log --graph draws the fork and the join.',
    line: 17,
    commits: [base(), logOn(), port(), m1('focus')],
    links: L2,
    refs: [main('e531030'), ben('13f91ba')],
    plates: file('port=8080', P('host', 'host=a'), 'log=on'),
    out: upTo(24),
  },
  {
    title: 'Ben sets host=b',
    caption:
      'Ben keeps working on his branch and changes host to b. His branch never got Ana\u2019s log=on: merging into main didn\u2019t change ben.',
    line: 22,
    commits: [base(), logOn(), port(), m1(), hostB('focus')],
    links: [...L2, ['13f91ba', 'a61dd0d']],
    refs: [main('e531030'), ben('a61dd0d', 'focus')],
    plates: file('port=8080', P('host', 'host=b', 'focus'), 'log=off'),
    out: upTo(26),
  },
  {
    title: 'Ana sets host=c',
    caption: 'On main, Ana changes the same line to c. Same line, two different changes since the last shared commit.',
    line: 25,
    commits: [base(), logOn(), port(), m1(), hostB(), hostC('focus')],
    links: [...L2, ['13f91ba', 'a61dd0d'], ['e531030', 'd605f8a']],
    refs: [main('d605f8a', 'focus'), ben('a61dd0d')],
    plates: file('port=8080', P('host', 'host=c', 'focus'), 'log=on'),
    out: upTo(28),
  },
  {
    title: 'A conflict',
    caption:
      'Both sides changed host from the base\u2019s value. Git can\u2019t know which one you want, so it merges what it can, stops, and leaves the choice in the file.',
    line: 26,
    commits: [base(), logOn(), port('focus'), m1(), hostB(), hostC()],
    links: [...L2, ['13f91ba', 'a61dd0d'], ['e531030', 'd605f8a']],
    refs: [main('d605f8a', 'risk'), ben('a61dd0d')],
    plates: file('port=8080', P('host', 'host: c | b', 'risk'), 'log=on'),
    rings: ['host'],
    out: upTo(32),
  },
  {
    title: 'Three versions in the file',
    caption:
      'Ours (HEAD) says c, theirs (ben) says b, and diff3 adds the base: a, from 13f91ba. The base moved: the first merge made Ben\u2019s port commit shared.',
    line: 27,
    commits: [base(), logOn(), port('focus'), m1(), hostB(), hostC()],
    links: [...L2, ['13f91ba', 'a61dd0d'], ['e531030', 'd605f8a']],
    refs: [main('d605f8a', 'risk'), ben('a61dd0d')],
    plates: file('port=8080', P('host', 'host: c | b', 'risk'), 'log=on'),
    rings: ['host'],
    out: upTo(43),
  },
  {
    title: 'You decide',
    caption:
      'Ana writes the file the way it should be, keeping host=c, then adds and commits it. Committing is what finishes the merge.',
    line: 32,
    commits: [base(), logOn(), port(), m1(), hostB(), hostC(), m2('focus')],
    links: [...L2, ['13f91ba', 'a61dd0d'], ['e531030', 'd605f8a'], ['d605f8a', 'd9d5d46'], ['a61dd0d', 'd9d5d46']],
    refs: [main('d9d5d46', 'focus'), ben('a61dd0d')],
    plates: file('port=8080', P('host', 'host=c', 'focus'), 'log=on'),
    out: upTo(45),
  },
  {
    title: 'Two parents again',
    caption:
      'The new commit lists both tips as parents. Next time these branches meet, a61dd0d is the base, so the host conflict never comes back.',
    line: 33,
    commits: [base(), logOn(), port(), m1(), hostB(), hostC(), m2('focus')],
    links: [...L2, ['13f91ba', 'a61dd0d'], ['e531030', 'd605f8a'], ['d605f8a', 'd9d5d46'], ['a61dd0d', 'd9d5d46']],
    refs: [main('d9d5d46'), ben('a61dd0d')],
    plates: file('port=8080', P('host', 'host=c', 'ok'), 'log=on'),
    out: OUT,
  },
]
