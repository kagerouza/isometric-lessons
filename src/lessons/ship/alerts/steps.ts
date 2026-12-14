import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with `node scripts/check-pg-lesson.mjs src/lessons/ship/alerts`. Output copied verbatim; identical over three
 * runs. The metrics are a fixed list (one entry per minute) instead of a real monitoring system, and the rules are
 * plain functions evaluated once per minute.
 */
export const code = `// Ten minutes of metrics, one entry per minute:
// [requests, errors, CPU %]
const minutes = [
  [2000, 20, 40], [2000, 20, 40],
  [2000, 20, 95], // 2: a batch job uses the CPU
  [8000, 80, 60], // 3: the daily peak
  [2000, 200, 40], // 4: one bad minute
  [2000, 20, 40], [2000, 20, 40],
  [100, 30, 10], // 7-9: at night, 30% fail
  [100, 30, 10],
  [100, 30, 10],
]
const rate = (i) => minutes[i][1] / minutes[i][0]
const bad = (i) => rate(i) > 0.05

// Four alert rules. Each looks at minute i.
const rules = {
  'cpu > 80%': (i) => minutes[i][2] > 80,
  'errors > 50': (i) => minutes[i][1] > 50,
  'rate > 5%': bad,
  'rate > 5%, 3 min': (i) =>
    i >= 2 && bad(i) && bad(i - 1) && bad(i - 2),
}

for (const [name, fires] of Object.entries(rules)) {
  const at = minutes.map((_, i) => i).filter(fires)
  const night = at.some((i) => i >= 7)
  console.log(name.padEnd(16),
    '· pages at', (at.join(',') || '-').padEnd(7),
    '· night', night ? 'caught' : 'missed')
}`

/** One plate. run: in focus · rest: at rest · good: pages when users hurt, only then · bad: noise or a miss · off: quiet. */
export interface Piece {
  id: string
  label: string
  state: 'run' | 'rest' | 'good' | 'bad' | 'off'
}

export interface Step extends BaseStep {
  minutes: Piece[]
  rules: Piece[]
  pager: Piece[]
}

const OUT = [
  'cpu > 80%        · pages at 2       · night missed',
  'errors > 50      · pages at 3,4     · night missed',
  'rate > 5%        · pages at 4,7,8,9 · night caught',
  'rate > 5%, 3 min · pages at 9       · night caught',
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Piece['state']): Piece => ({ id, label, state })
const day = (s: Piece['state'] = 'rest') => p('m-day', 'm0–6 · day', s)
const night = (s: Piece['state'] = 'bad') => p('m-night', 'night · 30%', s)
const cpu = (s: Piece['state'] = 'off') => p('r-cpu', 'cpu > 80%', s)
const count = (s: Piece['state'] = 'off') => p('r-count', 'errors > 50', s)
const rate = (s: Piece['state'] = 'off') => p('r-rate', 'rate > 5%', s)
const held = (s: Piece['state'] = 'off') => p('r-held', 'rate>5% · 3 min', s)
const pCpu = (s: Piece['state'] = 'bad') => p('p-cpu', 'cpu → m2', s)
const pCount = (s: Piece['state'] = 'bad') => p('p-count', 'count → m3,4', s)
const pRate = (s: Piece['state'] = 'rest') => p('p-rate', 'rate → m4,7,8,9', s)
const pHeld = (s: Piece['state'] = 'good') => p('p-held', '3 min → m9', s)

export const steps: Step[] = [
  {
    title: 'Ten minutes of metrics',
    caption:
      'Each minute has a request count, an error count and CPU use. Daytime traffic is 2000 requests a minute with 1% errors, which is normal for this service.',
    line: 3,
    minutes: [day('run')],
    rules: [],
    pager: [],
    out: [],
  },
  {
    title: 'The incident that matters',
    caption:
      'At night, minutes 7 to 9, 30% of requests fail. Only 100 requests a minute, but every one of those failures is a real person who couldn’t pay. This is what should wake someone.',
    line: 9,
    minutes: [day(), night('run')],
    rules: [],
    pager: [],
    out: [],
  },
  {
    title: 'Four rules',
    caption:
      'Four alert rules, each a function of one minute. The loop checks every rule against every minute and reports when it would page and whether it caught the night.',
    line: 17,
    minutes: [day(), night()],
    rules: [cpu('rest'), count('rest'), rate('rest'), held('rest')],
    pager: [],
    out: [],
  },
  {
    title: 'CPU is a cause, not a symptom',
    caption:
      'The CPU rule pages at minute 2, when a batch job was busy and every user was fine. At night the CPU sat at 10% while requests failed, so it never fired.',
    line: 28,
    minutes: [day(), night(), p('m-2', 'm2 · cpu 95%', 'run')],
    rules: [cpu('bad'), count(), rate(), held()],
    pager: [pCpu()],
    out: upTo(1),
  },
  {
    title: 'Counts grow with traffic',
    caption:
      'An error count pages at the daily peak: 80 errors out of 8000 is still 1%. At night, 30 errors out of 100 stays under 50. A count measures traffic as much as failure.',
    line: 28,
    minutes: [day(), night(), p('m-3', 'm3 · 8000 req', 'run')],
    rules: [cpu(), count('bad'), rate(), held()],
    pager: [pCpu(), pCount()],
    out: upTo(2),
  },
  {
    title: 'A rate catches the night',
    caption:
      'The share of failed requests is what users feel. It pages at night, but also for minute 4, one bad minute that fixed itself before anyone could act.',
    line: 28,
    minutes: [day(), night(), p('m-4', 'm4 · 10% err', 'run')],
    rules: [cpu(), count(), rate('run'), held()],
    pager: [pCpu(), pCount(), pRate()],
    out: upTo(3),
  },
  {
    title: 'Long enough to mean it',
    caption:
      'Requiring three bad minutes in a row ignores the blip and pages once, at minute 9. One page, for the one real incident.',
    line: 28,
    minutes: [day(), night()],
    rules: [cpu(), count(), rate(), held('good')],
    pager: [pCpu(), pCount(), pRate(), pHeld()],
    out: OUT,
  },
  {
    title: 'The price of waiting',
    caption:
      'The rule waited three minutes while users failed. That is the trade: a longer window means fewer false pages and a later real one. Pick it per service, on purpose.',
    line: 22,
    minutes: [day(), night()],
    rules: [cpu(), count(), rate(), held('run')],
    pager: [pCpu('off'), pCount('off'), pRate('off'), pHeld()],
    out: OUT,
  },
]
