import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real git (`node scripts/check-git-lesson.mjs src/lessons/git/bisect`): a fresh temporary repo, fixed names
 * and clock, so every id is the same on every run. Output copied verbatim; identical over three runs. bisect prints
 * full 40-character ids; the sample shortens them with sed and cuts `bisect run` after its verdict (the rest repeats
 * the commit). The steps reveal the run's lines as each test runs.
 */
export const code = `git init -q
# Eight commits; one of them breaks the app.
for i in 1 2 3 4 5 6 7 8; do
  echo "step $i" >> app.txt
  [ $i = 6 ] && echo 'total=-1' >> app.txt
  git add app.txt
  git commit -q -m "c$i"
done
git log --oneline

# The test: exit 0 if good, 1 if bad.
echo '! grep -q "total=-1" app.txt' > test.sh
# Show 7-character ids instead of 40.
s='s/([0-9a-f]{7})[0-9a-f]{33}/\\1/'

git bisect start HEAD HEAD~7 | sed -E "$s"
git bisect run sh test.sh | sed -E "$s" | head -8
git bisect reset`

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

/** A plate on the front row: a test result, or the commit bisect named */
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
  '$ git log --oneline',
  'f134042 c8',
  '415a344 c7',
  '80ff642 c6',
  '7a36943 c5',
  '8803284 c4',
  '11b51aa c3',
  'e65d93f c2',
  'd1a5720 c1',
  '$ git bisect start HEAD HEAD~7 | sed -E "$s"',
  'Bisecting: 3 revisions left to test after this (roughly 2 steps)',
  '[8803284] c4',
  '$ git bisect run sh test.sh | sed -E "$s" | head -8',
  "running 'sh' 'test.sh'",
  'Bisecting: 1 revision left to test after this (roughly 1 step)',
  '[80ff642] c6',
  "running 'sh' 'test.sh'",
  'Bisecting: 0 revisions left to test after this (roughly 0 steps)',
  '[7a36943] c5',
  "running 'sh' 'test.sh'",
  "80ff642 is the first 'bad' commit",
  '$ git bisect reset',
  'Previous HEAD position was 7a36943 c5',
  "Switched to branch 'main'",
]
const upTo = (n: number) => OUT.slice(0, n)

const IDS = ['d1a5720', 'e65d93f', '11b51aa', '8803284', '7a36943', '80ff642', '415a344', 'f134042']
type S = Commit['state']
/** States for c1..c8, as one string: r rest, f focus (testing now), g good, b bad, x ruled out. */
const history = (states: string): Commit[] =>
  IDS.map((id, i) => ({
    id,
    col: i,
    lane: 0,
    state: ({ r: 'rest', f: 'focus', g: 'good', b: 'risk', x: 'gone' } as Record<string, S>)[states[i]],
  }))
const LINKS: [string, string][] = IDS.slice(1).map((id, i) => [IDS[i], id])
const R = (id: string, label: string, at: string, state: Ref['state'] = 'branch'): Ref => ({ id, label, at, state })
const main = R('main', 'main', 'f134042')
const bad = (at = 'f134042') => R('bad', 'bad', at, 'risk')
const good = (at = 'd1a5720') => R('good', 'good', at)
const head = (at: string) => R('head', 'HEAD', at, 'focus')
const P = (id: string, label: string, state: Plate['state']): Plate => ({ id, label, state })
const t4 = P('t4', 'c4: good', 'ok')
const t6 = P('t6', 'c6: bad', 'risk')
const t5 = P('t5', 'c5: good', 'ok')

export const steps: Step[] = [
  {
    title: 'Eight commits, one bug',
    caption:
      'Eight commits on main. One of them made the app print total=-1, and nobody knows which. c1 is known to be fine; c8, the newest, is broken.',
    line: 9,
    commits: history('rrrrrrrr'),
    links: LINKS,
    refs: [main],
    plates: [],
    out: upTo(10),
  },
  {
    title: 'A test that answers yes or no',
    caption:
      'bisect needs a script that exits 0 when a commit is good and 1 when it is bad. This one fails if app.txt contains the broken total.',
    line: 12,
    commits: history('rrrrrrrr'),
    links: LINKS,
    refs: [main],
    plates: [P('test', 'test.sh', 'stored')],
    out: upTo(10),
  },
  {
    title: 'Start in the middle',
    caption:
      'bisect start takes a bad commit (HEAD) and a good one (HEAD~7). Six commits in between could be the culprit, so git checks out one near the middle: c4.',
    line: 16,
    commits: history('grrfrrrb'),
    links: LINKS,
    refs: [main, bad(), good(), head('8803284')],
    plates: [],
    out: upTo(13),
  },
  {
    title: 'c4 is good',
    caption:
      'bisect run runs the test on c4: it passes. So c2 and c3 must be good too, and the bug is in c5 to c8. Half the range is gone after one test.',
    line: 17,
    commits: history('xxxgrfrb'),
    links: LINKS,
    refs: [main, bad(), good('8803284'), head('80ff642')],
    plates: [t4],
    out: upTo(17),
  },
  {
    title: 'c6 is bad',
    caption:
      'Next git checks out c6, between c4 and c8. The test fails. Now the first bad commit is c5 or c6, and c7 no longer matters.',
    line: 17,
    commits: history('xxxgfbxb'),
    links: LINKS,
    refs: [main, bad('80ff642'), good('8803284'), head('7a36943')],
    plates: [t4, t6],
    out: upTo(20),
  },
  {
    title: 'c5 is good: c6 did it',
    caption:
      'c5 passes, so c6 is the first commit where the test fails. Three test runs instead of seven, and git names the commit to read.',
    line: 17,
    commits: history('xxxggbxx'),
    links: LINKS,
    refs: [main, bad('80ff642'), good('7a36943'), head('7a36943')],
    plates: [t4, t6, t5, P('found', '→ 80ff642', 'focus')],
    rings: ['80ff642'],
    out: upTo(22),
  },
  {
    title: 'Back where you were',
    caption:
      'bisect reset returns to main. The verdict is only as good as the test: it must fail for this bug, and only for this bug, on every commit it touches.',
    line: 18,
    commits: history('rrrrrbrr'),
    links: LINKS,
    refs: [R('main', 'main', 'f134042', 'focus')],
    plates: [t4, t6, t5, P('found', '→ 80ff642', 'risk')],
    rings: ['80ff642'],
    out: OUT,
  },
]
