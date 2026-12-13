import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real git (`node scripts/check-git-lesson.mjs src/lessons/git/rebase-replays`): a fresh temporary repo, a
 * bare "origin" and Ben's clone next to it, fixed names and clock, so every id is the same on every run. Output copied
 * verbatim; identical over three runs. Ben pulls with an explicit `../origin topic`: a clone stores the remote's
 * absolute path, which would end up in the merge message and change the merge commit's id from run to run.
 */
export const code = `git init -q --bare ../origin
git init -q
git remote add origin ../origin
echo a > f.txt
git add f.txt
git commit -q -m "A"
git switch -q -c topic
echo x > x.txt
git add x.txt
git commit -q -m "X"
git push -q origin main topic

# Ben builds on topic.
git clone -q -b topic ../origin ../ben
echo z > ../ben/z.txt
as Ben git -C ../ben add z.txt
as Ben git -C ../ben commit -q -m "Z"

# Meanwhile main moves on.
git switch -q main
echo b >> f.txt
git commit -q -am "B"
git switch -q topic
git log --oneline --graph --all

# Replay X on top of B.
git rebase -q main
git log --oneline --graph
git cat-file -t 2baf484
git push -q -f origin topic

# Ben pulls the rewritten branch.
as Ben git -C ../ben pull -q ../origin topic
as Ben git -C ../ben log --oneline`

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

/** A plate on the front row: which commit each copy of topic points to */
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
  '$ git init -q --bare ../origin',
  '$ git init -q',
  '$ git remote add origin ../origin',
  '$ git add f.txt',
  '$ git commit -q -m "A"',
  '$ git switch -q -c topic',
  '$ git add x.txt',
  '$ git commit -q -m "X"',
  '$ git push -q origin main topic',
  '$ git clone -q -b topic ../origin ../ben',
  '$ as Ben git -C ../ben add z.txt',
  '$ as Ben git -C ../ben commit -q -m "Z"',
  '$ git switch -q main',
  '$ git commit -q -am "B"',
  '$ git switch -q topic',
  '$ git log --oneline --graph --all',
  '* 895ac28 B',
  '| * 2baf484 X',
  '|/  ',
  '* a94ee19 A',
  '$ git rebase -q main',
  '$ git log --oneline --graph',
  '* b06beee X',
  '* 895ac28 B',
  '* a94ee19 A',
  '$ git cat-file -t 2baf484',
  'commit',
  '$ git push -q -f origin topic',
  '$ as Ben git -C ../ben pull -q ../origin topic',
  '$ as Ben git -C ../ben log --oneline',
  "a577c26 Merge branch 'topic' of ../origin into topic",
  'b06beee X',
  '895ac28 B',
  '89cd059 Z',
  '2baf484 X',
  'a94ee19 A',
]
const upTo = (n: number) => OUT.slice(0, n)

const C = (id: string, col: number, lane: 0 | 1, state: Commit['state'] = 'rest'): Commit => ({ id, col, lane, state })
const A = (s?: Commit['state']) => C('a94ee19', 0, 0, s)
const B = (s?: Commit['state']) => C('895ac28', 1, 0, s)
const X = (s?: Commit['state']) => C('2baf484', 1, 1, s)
const Z = (s?: Commit['state']) => C('89cd059', 2, 1, s)
const X2 = (s?: Commit['state']) => C('b06beee', 2, 0, s)
const M = (s?: Commit['state']) => C('a577c26', 3, 1, s)
const R = (id: string, label: string, at: string, state: Ref['state'] = 'branch'): Ref => ({ id, label, at, state })
const P = (id: string, label: string, state: Plate['state'] = 'ok'): Plate => ({ id, label, state })
const ana = (tip: string, s?: Plate['state']) => P('ana', `Ana ${tip}`, s)
const origin = (tip: string, s: Plate['state'] = 'stored') => P('origin', `origin ${tip}`, s)
const benP = (tip: string, s?: Plate['state']) => P('ben', `Ben ${tip}`, s)
const AX: [string, string] = ['a94ee19', '2baf484']
const XZ: [string, string] = ['2baf484', '89cd059']
const AB: [string, string] = ['a94ee19', '895ac28']
const BX2: [string, string] = ['895ac28', 'b06beee']
const MERGE: [string, string][] = [
  ['89cd059', 'a577c26'],
  ['b06beee', 'a577c26'],
]

export const steps: Step[] = [
  {
    title: 'A topic branch',
    caption:
      'Ana commits A on main, then X on a branch called topic. X\u2019s id, 2baf484, covers its content, its parent A and its date.',
    line: 10,
    commits: [A(), X('focus')],
    links: [AX],
    refs: [R('main', 'main', 'a94ee19'), R('topic', 'topic', '2baf484', 'focus')],
    plates: [ana('2baf484')],
    out: upTo(8),
  },
  {
    title: 'Pushed: now it is shared',
    caption: 'Ana pushes both branches. From here on, other people can have X in their own repositories.',
    line: 11,
    commits: [A(), X()],
    links: [AX],
    refs: [R('main', 'main', 'a94ee19'), R('topic', 'topic', '2baf484')],
    plates: [ana('2baf484'), origin('2baf484', 'focus')],
    out: upTo(9),
  },
  {
    title: 'Ben builds on X',
    caption:
      'Ben clones topic and commits Z on top of X. His Z names 2baf484 as its parent, and that can never change.',
    line: 17,
    commits: [A(), X(), Z('focus')],
    links: [AX, XZ],
    refs: [R('main', 'main', 'a94ee19'), R('topic', 'topic', '2baf484'), R('benb', 'ben', '89cd059', 'focus')],
    plates: [ana('2baf484'), origin('2baf484'), benP('89cd059', 'focus')],
    out: upTo(12),
  },
  {
    title: 'main moves on',
    caption: 'Meanwhile Ana commits B on main. topic now starts from an older point of main than main\u2019s tip.',
    line: 22,
    commits: [A(), B('focus'), X(), Z()],
    links: [AB, AX, XZ],
    refs: [R('main', 'main', '895ac28', 'focus'), R('topic', 'topic', '2baf484'), R('benb', 'ben', '89cd059')],
    plates: [ana('2baf484'), origin('2baf484'), benP('89cd059')],
    out: upTo(14),
  },
  {
    title: 'Two lines from A',
    caption:
      'Ana\u2019s graph shows B and X both growing from A. She wants topic to start from B instead, so she rebases.',
    line: 24,
    commits: [A(), B(), X(), Z()],
    links: [AB, AX, XZ],
    refs: [R('main', 'main', '895ac28'), R('topic', 'topic', '2baf484'), R('benb', 'ben', '89cd059')],
    plates: [ana('2baf484'), origin('2baf484'), benP('89cd059')],
    out: upTo(20),
  },
  {
    title: 'Rebase writes a new commit',
    caption:
      'A commit can\u2019t change its parent, so rebase replays X\u2019s change on top of B as a new commit, b06beee, and moves topic to it. Same change, new id.',
    line: 27,
    commits: [A(), B(), X('gone'), Z(), X2('focus')],
    links: [AB, AX, XZ, BX2],
    refs: [R('main', 'main', '895ac28'), R('topic', 'topic', 'b06beee', 'focus'), R('benb', 'ben', '89cd059')],
    plates: [ana('b06beee', 'focus'), origin('2baf484'), benP('89cd059')],
    out: upTo(21),
  },
  {
    title: 'A straight line',
    caption:
      'Ana\u2019s history now reads A, B, X. It looks as if X was always written after B. The X in it is not the X Ben has.',
    line: 28,
    commits: [A(), B(), X('gone'), Z(), X2('focus')],
    links: [AB, AX, XZ, BX2],
    refs: [R('main', 'main', '895ac28'), R('topic', 'topic', 'b06beee'), R('benb', 'ben', '89cd059')],
    plates: [ana('b06beee'), origin('2baf484'), benP('89cd059')],
    out: upTo(25),
  },
  {
    title: 'The old X still exists',
    caption:
      'Nothing was edited: the old 2baf484 is still a commit in the store. No branch of Ana\u2019s points to it, but Ben\u2019s Z does.',
    line: 29,
    commits: [A(), B(), X('focus'), Z(), X2()],
    links: [AB, AX, XZ, BX2],
    refs: [R('main', 'main', '895ac28'), R('topic', 'topic', 'b06beee'), R('benb', 'ben', '89cd059')],
    plates: [ana('b06beee'), origin('2baf484'), benP('89cd059')],
    out: upTo(27),
  },
  {
    title: 'Force-push',
    caption:
      'A normal push would be refused: origin\u2019s topic isn\u2019t part of the new history. -f replaces it. Ben\u2019s work now sits on a commit the branch no longer has.',
    line: 30,
    commits: [A(), B(), X('risk'), Z(), X2()],
    links: [AB, AX, XZ, BX2],
    refs: [R('main', 'main', '895ac28'), R('topic', 'topic', 'b06beee'), R('benb', 'ben', '89cd059')],
    plates: [ana('b06beee'), origin('b06beee', 'risk'), benP('89cd059')],
    rings: ['2baf484'],
    out: upTo(28),
  },
  {
    title: 'Ben pulls',
    caption:
      'To git, origin\u2019s b06beee and Ben\u2019s 2baf484 are unrelated commits, so pull merges them. The change in X is now in Ben\u2019s history twice.',
    line: 33,
    commits: [A(), B(), X('risk'), Z(), X2('risk'), M('focus')],
    links: [AB, AX, XZ, BX2, ...MERGE],
    refs: [R('main', 'main', '895ac28'), R('topic', 'topic', 'b06beee'), R('benb', 'ben', 'a577c26', 'focus')],
    plates: [ana('b06beee'), origin('b06beee'), benP('a577c26', 'risk')],
    rings: ['2baf484', 'b06beee'],
    out: upTo(29),
  },
  {
    title: 'X, twice',
    caption:
      'Ben\u2019s log lists X twice with two ids. If he pushes, the old X is back on topic. Rebase only what you haven\u2019t shared, or agree on it first.',
    line: 34,
    commits: [A(), B(), X('risk'), Z(), X2('risk'), M()],
    links: [AB, AX, XZ, BX2, ...MERGE],
    refs: [R('main', 'main', '895ac28'), R('topic', 'topic', 'b06beee'), R('benb', 'ben', 'a577c26')],
    plates: [ana('b06beee'), origin('b06beee'), benP('a577c26', 'risk')],
    rings: ['2baf484', 'b06beee'],
    out: OUT,
  },
]
