import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run on PostgreSQL 18 through psql (`node scripts/check-pg-lesson.mjs src/lessons/pg/window-functions`, a fresh
 * database per run). Output copied verbatim (psql's blank lines between results left out); identical over three runs.
 * The first query's row_number() has no tie-breaker, so which of ana and ben gets 1 is up to the sort: it held over
 * every run here, and the lesson says it is not guaranteed.
 */
export const code = `create table scores (name text, team text, pts int);
insert into scores values
  ('ana', 'red', 90), ('ben', 'red', 90),
  ('cem', 'red', 70), ('dan', 'blue', 80),
  ('eli', 'blue', 60), ('fay', 'blue', 50);

-- three ways to number rows with ties
select name, pts,
  row_number() over w, rank() over w,
  dense_rank() over w
from scores window w as (order by pts desc)
order by pts desc, name;

-- running total: this row plus every row before
select name, pts, sum(pts) over (
  order by pts desc, name) as total
from scores order by pts desc, name;

-- WHERE runs before window functions
select name from scores
where rank() over (order by pts desc) = 1;

-- top 2 per team: number in a CTE, filter outside
with ranked as (
  select name, team, pts, row_number() over (
    partition by team order by pts desc, name) as n
  from scores)
select team, name, pts from ranked
where n <= 2 order by team, n;

-- a CTE is inlined, like a subquery...
explain (costs off)
with red as (select * from scores
             where team = 'red')
select name from red where pts > 80;
-- ...unless you ask for MATERIALIZED
explain (costs off)
with red as materialized (select * from scores
             where team = 'red')
select name from red where pts > 80;`

/** rest: a row at rest · focus: the rows this step is about · kept: in the result · out: filtered out. */
export type RowState = 'rest' | 'focus' | 'kept' | 'out'

export interface Row {
  /** Stable id (the name), so a row slides when the order changes. */
  id: string
  /** name, team, pts (≤ 10 characters). */
  label: string
  /** Computed window columns, in the order of Step.cols. */
  cells: string[]
  state: RowState
}

export interface Step extends BaseStep {
  /** Headers of the computed columns (≤ 3 characters each). */
  cols: string[]
  rows: Row[]
  /** The clause or plan this step is about, top to bottom (≤ 13 characters each). */
  side: { label: string; tone: 'clause' | 'node' | 'error' }[]
  /** The statement failed. */
  error?: boolean
}

type Base = [id: string, team: string, pts: number]
const BY_PTS: Base[] = [
  ['ana', 'red', 90],
  ['ben', 'red', 90],
  ['dan', 'blue', 80],
  ['cem', 'red', 70],
  ['eli', 'blue', 60],
  ['fay', 'blue', 50],
]
const BY_TEAM: Base[] = [BY_PTS[2], BY_PTS[4], BY_PTS[5], BY_PTS[0], BY_PTS[1], BY_PTS[3]]

const rows = (base: Base[], cells: (i: number) => string[], state: (i: number) => RowState): Row[] =>
  base.map(([id, team, pts], i) => ({ id, label: `${id} ${team} ${pts}`, cells: cells(i), state: state(i) }))

const T1 = [
  ' name | pts | row_number | rank | dense_rank ',
  '------+-----+------------+------+------------',
  ' ana  |  90 |          1 |    1 |          1',
  ' ben  |  90 |          2 |    1 |          1',
  ' dan  |  80 |          3 |    3 |          2',
  ' cem  |  70 |          4 |    4 |          3',
  ' eli  |  60 |          5 |    5 |          4',
  ' fay  |  50 |          6 |    6 |          5',
  '(6 rows)',
]
const T2 = [
  ' name | pts | total ',
  '------+-----+-------',
  ' ana  |  90 |    90',
  ' ben  |  90 |   180',
  ' dan  |  80 |   260',
  ' cem  |  70 |   330',
  ' eli  |  60 |   390',
  ' fay  |  50 |   440',
  '(6 rows)',
]
const E = [
  'ERROR:  window functions are not allowed in WHERE',
  'LINE 2: where rank() over (order by pts desc) = 1;',
  '              ^',
]
const T3 = [
  ' team | name | pts ',
  '------+------+-----',
  ' blue | dan  |  80',
  ' blue | eli  |  60',
  ' red  | ana  |  90',
  ' red  | ben  |  90',
  '(4 rows)',
]
const P1 = [
  '                   QUERY PLAN                    ',
  '-------------------------------------------------',
  ' Seq Scan on scores',
  "   Filter: ((pts > 80) AND (team = 'red'::text))",
  '(2 rows)',
]
const P2 = [
  '               QUERY PLAN               ',
  '----------------------------------------',
  ' CTE Scan on red',
  '   Filter: (pts > 80)',
  '   CTE red',
  '     ->  Seq Scan on scores',
  "           Filter: (team = 'red'::text)",
  '(5 rows)',
]

const RN = ['1', '2', '3', '4', '5', '6']
const RK = ['1', '1', '3', '4', '5', '6']
const DR = ['1', '1', '2', '3', '4', '5']
const TOTAL = ['90', '180', '260', '330', '390', '440']
const N = ['1', '2', '3', '1', '2', '3']
const none = () => []
const at = (s: RowState) => () => s
const redOver80 = (i: number): RowState => (i < 2 ? 'kept' : 'out')

export const steps: Step[] = [
  {
    title: 'Six players, two teams',
    caption:
      'One small table: a name, a team and points. ana and ben tie at 90. Every query below reads these six rows.',
    line: 2,
    cols: [],
    rows: rows(BY_PTS, none, at('rest')),
    side: [],
    out: [],
  },
  {
    title: 'row_number(): one number each',
    caption:
      'A window function computes a value for each row from a set of rows around it, without collapsing them like GROUP BY. row_number() counts 1, 2, 3… in the window’s order, even across a tie.',
    line: 9,
    cols: ['rn'],
    rows: rows(BY_PTS, (i) => [RN[i]], (i) => (i < 2 ? 'focus' : 'rest')),
    side: [
      { label: 'over w', tone: 'clause' },
      { label: 'order by pts', tone: 'clause' },
    ],
    out: T1,
  },
  {
    title: 'rank() and dense_rank() share ties',
    caption:
      'ana and ben both get rank 1, and rank() then skips to 3 for dan. dense_rank() gives dan 2: no gap. Which tied row row_number() calls 1 is up to the sort.',
    line: 10,
    cols: ['rn', 'rk', 'dr'],
    rows: rows(BY_PTS, (i) => [RN[i], RK[i], DR[i]], (i) => (i < 3 ? 'focus' : 'rest')),
    side: [
      { label: 'over w', tone: 'clause' },
      { label: 'order by pts', tone: 'clause' },
    ],
    out: T1,
  },
  {
    title: 'A running total',
    caption:
      'sum(pts) over (order by …) adds up the rows from the first one to the current one. name breaks the tie, so ana and ben each get their own step: 90, then 180.',
    line: 16,
    cols: ['sum'],
    rows: rows(BY_PTS, (i) => [TOTAL[i]], at('kept')),
    side: [
      { label: 'sum(pts) over', tone: 'clause' },
      { label: 'first → row', tone: 'clause' },
    ],
    out: [...T1, ...T2],
  },
  {
    title: 'WHERE can’t see window results',
    caption:
      'WHERE filters rows before window functions run, so there is no rank to test yet. Postgres refuses the query. Testing an alias such as rk fails too: column "rk" does not exist.',
    line: 21,
    cols: [],
    rows: rows(BY_PTS, none, at('rest')),
    side: [
      { label: 'where rank()…', tone: 'clause' },
      { label: 'not allowed', tone: 'error' },
    ],
    error: true,
    out: [...T1, ...T2, ...E],
  },
  {
    title: 'Number each team separately',
    caption:
      'partition by team restarts the numbering for every team. Inside the CTE, each player gets n: their place in their own team, best first, name breaking ties.',
    line: 26,
    cols: ['n'],
    rows: rows(BY_TEAM, (i) => [N[i]], at('focus')),
    side: [
      { label: 'partition team', tone: 'clause' },
      { label: 'order by pts', tone: 'clause' },
    ],
    out: [...T1, ...T2, ...E],
  },
  {
    title: 'Filter outside: top 2 per team',
    caption:
      'The outer query reads the CTE’s rows, where n is now an ordinary column, so WHERE n <= 2 works. cem and fay, third in their teams, drop out.',
    line: 29,
    cols: ['n'],
    rows: rows(BY_TEAM, (i) => [N[i]], (i) => (N[i] === '3' ? 'out' : 'kept')),
    side: [{ label: 'where n <= 2', tone: 'clause' }],
    out: [...T1, ...T2, ...E, ...T3],
  },
  {
    title: 'A CTE is inlined',
    caption:
      'Since PostgreSQL 12 a CTE used once is planned like a subquery. The plan has no trace of red: one Seq Scan with both conditions merged into a single Filter.',
    line: 35,
    cols: [],
    rows: rows(BY_PTS, none, redOver80),
    side: [
      { label: 'Seq Scan', tone: 'node' },
      { label: 'both filters', tone: 'clause' },
    ],
    out: [...T1, ...T2, ...E, ...T3, ...P1],
  },
  {
    title: 'MATERIALIZED keeps it separate',
    caption:
      'AS MATERIALIZED computes the CTE once on its own, then the outer query scans its result: pts > 80 is applied afterwards. Use it deliberately, when you want the CTE to run exactly once.',
    line: 38,
    cols: [],
    rows: rows(BY_PTS, none, redOver80),
    side: [
      { label: 'CTE Scan red', tone: 'node' },
      { label: 'pts > 80', tone: 'clause' },
      { label: 'CTE red', tone: 'node' },
      { label: 'team = red', tone: 'clause' },
    ],
    out: [...T1, ...T2, ...E, ...T3, ...P1, ...P2],
  },
]
