import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real git (`node scripts/check-git-lesson.mjs src/lessons/git/secrets-in-history`): a fresh temporary folder
 * holding your repo, a bare "origin" and Ben's clone, with a fixed clock, so every id is the same on every run. Output
 * copied verbatim; identical over three runs. The key is fake.
 */
export const code = `git init -q --bare ../origin
git init -q
git remote add origin ../origin
echo 'PORT=3000' > app.env
echo 'KEY=sk_live_42' >> app.env
git add app.env
git commit -q -m "config"
git push -q -u origin main

# "Remove the key" in a new commit, and push.
echo 'PORT=3000' > app.env
git commit -q -am "remove key"
git push -q
git clone -q ../origin ../ben

# Any clone finds it in two commands.
git -C ../ben log --oneline -S sk_live_42
git -C ../ben show 1b8dbd3:app.env

# Rewrite: one commit that never had the key.
git reset -q --hard HEAD~1
echo 'PORT=3000' > app.env
git commit -q --amend -am "config"
git push -q --force
git log --oneline origin/main

# Ben's clone still has the old commit...
git -C ../ben show 1b8dbd3:app.env
# ...and so does origin, until it collects garbage.
git -C ../origin show 1b8dbd3:app.env`

/** A commit in one repository. new: just made or just arrived · lost: holds the leaked key · gone: unreachable. */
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
  '$ git remote add origin ../origin',
  '$ git add app.env',
  '$ git commit -q -m "config"',
  '$ git push -q -u origin main',
  '$ git commit -q -am "remove key"',
  '$ git push -q',
  '$ git clone -q ../origin ../ben',
  '$ git -C ../ben log --oneline -S sk_live_42',
  '65cb49c remove key',
  '1b8dbd3 config',
  '$ git -C ../ben show 1b8dbd3:app.env',
  'PORT=3000',
  'KEY=sk_live_42',
  '$ git reset -q --hard HEAD~1',
  '$ git commit -q --amend -am "config"',
  '$ git push -q --force',
  '$ git log --oneline origin/main',
  'b37915a config',
  '$ git -C ../ben show 1b8dbd3:app.env',
  'PORT=3000',
  'KEY=sk_live_42',
  '$ git -C ../origin show 1b8dbd3:app.env',
  'PORT=3000',
  'KEY=sk_live_42',
]
const upTo = (n: number) => OUT.slice(0, n)

const c =
  (id: string, label: string) =>
  (state: Commit['state'] = 'rest'): Commit => ({ id, label, state })
const K = c('k', '1b8dbd3 key')
const R = c('r', '65cb49c rm')
const N = c('n', 'b37915a new')
const main = (to: string, state: Ref['state'] = 'ok'): Ref => ({ id: 'main', label: `main → ${to}`, state })
const om = (to: string, state: Ref['state'] = 'ok'): Ref => ({ id: 'om', label: `origin/main→${to}`, state })

const you = (commits: Commit[], refs: Ref[]): Repo => ({ name: 'you', commits, refs })
const origin = (commits: Commit[], refs: Ref[]): Repo => ({ name: 'origin', commits, refs })
const ben = (commits: Commit[], refs: Ref[]): Repo => ({ name: 'ben', commits, refs })

const BEN = (state: Commit['state'] = 'lost') => ben([K(state), R()], [main('rm'), om('rm')])

export const steps: Step[] = [
  {
    title: 'A key gets committed',
    caption:
      'app.env goes in with a live API key in it, and the commit is pushed. From this moment the key is in a blob on two machines.',
    line: 8,
    repos: [you([K('lost')], [main('key'), om('key')]), origin([K('lost')], [main('key', 'moved')]), ben([], [])],
    out: upTo(6),
  },
  {
    title: '"Remove the key"',
    caption:
      'The usual fix: delete the line and commit again. The new commit’s file has no key. The first commit is untouched, because commits never change.',
    line: 12,
    repos: [
      you([K('lost'), R('new')], [main('rm', 'moved'), om('key', 'stale')]),
      origin([K('lost')], [main('key')]),
      ben([], []),
    ],
    out: upTo(7),
  },
  {
    title: 'Pushed and cloned',
    caption:
      'The fix is pushed and Ben clones. A clone copies the whole history, so Ben now has the commit with the key too, without ever looking at it.',
    line: 14,
    repos: [
      you([K('lost'), R()], [main('rm'), om('rm', 'moved')]),
      origin([K('lost'), R('new')], [main('rm', 'moved')]),
      BEN(),
    ],
    out: upTo(9),
  },
  {
    title: 'Searching history',
    caption:
      'log -S lists every commit that added or removed the string: both of them. Scanners that crawl public repos run exactly this kind of search.',
    line: 17,
    repos: [you([K('lost'), R()], [main('rm'), om('rm')]), origin([K('lost'), R()], [main('rm')]), BEN()],
    out: upTo(12),
  },
  {
    title: 'The key, one command away',
    caption:
      'show <commit>:<path> prints the file as it was in that commit. The key is right there. Deleting it in a later commit hid it from the latest version only.',
    line: 18,
    repos: [you([K('lost'), R()], [main('rm'), om('rm')]), origin([K('lost'), R()], [main('rm')]), BEN()],
    out: upTo(15),
  },
  {
    title: 'Rewrite the history',
    caption:
      'Go back to the first commit and amend it without the key. That writes a new commit, b37915a, that never had it. Your main no longer leads to the old commits.',
    line: 23,
    repos: [
      you([K('lost'), R(), N('new')], [main('new', 'moved'), om('rm', 'stale')]),
      origin([K('lost'), R()], [main('rm')]),
      BEN(),
    ],
    out: upTo(17),
  },
  {
    title: 'Force-push the clean branch',
    caption:
      'The force-push replaces origin’s main. Anyone who clones from now on gets one clean commit. People who already have the old history keep it.',
    line: 25,
    repos: [
      you([K('lost'), R('gone'), N()], [main('new'), om('new', 'moved')]),
      origin([K('lost'), R('gone'), N('new')], [main('new', 'moved')]),
      ben([K('lost'), R()], [main('rm'), om('rm', 'stale')]),
    ],
    out: upTo(20),
  },
  {
    title: 'Ben still has it',
    caption:
      'Ben’s clone was made before the rewrite. The old commit is in it and the key prints as before. So is every other clone, fork and CI cache.',
    line: 28,
    repos: [
      you([K('lost'), R('gone'), N()], [main('new'), om('new')]),
      origin([K('lost'), R('gone'), N()], [main('new')]),
      ben([K('lost'), R()], [main('rm'), om('rm', 'stale')]),
    ],
    out: upTo(23),
  },
  {
    title: 'So does origin',
    caption:
      'Even origin still serves the commit by its id until garbage collection, and hosts may keep it longer. Rewriting is cleanup. Revoking the key is the fix, and it comes first.',
    line: 30,
    repos: [
      you([K('lost'), R('gone'), N()], [main('new'), om('new')]),
      origin([K('lost'), R('gone'), N()], [main('new')]),
      ben([K('lost'), R()], [main('rm'), om('rm', 'stale')]),
    ],
    out: OUT,
  },
]
