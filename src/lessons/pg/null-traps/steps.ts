import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run on PostgreSQL 18 through psql (`node scripts/check-pg-lesson.mjs src/lessons/pg/null-traps`, a fresh database
 * per run). Output copied verbatim; identical over three runs. Line 1 turns on tuples-only, unaligned output (one
 * `label|value` line per query) and line 2 prints NULL as the word NULL.
 */
export const code = `\\t \\a
\\pset null NULL
create table orders (id int, coupon int);
insert into orders
  values (1, 10), (2, null), (3, 30);
create table coupons (code int);
insert into coupons values (10), (null);

-- 1. Comparing with NULL gives NULL, not true
select 'null = null', null = null;
select 'coupon = null',
  count(*) from orders where coupon = null;
select 'coupon is null',
  count(*) from orders where coupon is null;

-- 2. <> also drops the NULL row
select 'coupon <> 10',
  count(*) from orders where coupon <> 10;
select 'is distinct from 10', count(*)
  from orders where coupon is distinct from 10;

-- 3. NOT IN a list that holds a NULL
select 'not in coupons', count(*) from orders
  where coupon not in (select code from coupons);
select 'not exists', count(*) from orders o
  where not exists (select 1 from coupons c
                    where c.code = o.coupon);

-- 4. Aggregates skip NULLs
select 'count(*)', count(*) from orders;
select 'count(coupon)', count(coupon) from orders;
select 'sum of no rows', sum(coupon)
  from orders where id > 9;
select 'coalesce', coalesce(sum(coupon), 0)
  from orders where id > 9;`

/** What a WHERE condition (or an aggregate) made of one row. */
export type Verdict = 'true' | 'false' | 'unknown' | 'counted' | 'skipped'

export interface Step extends BaseStep {
  /** The expression this step evaluates, shown on the front plate. */
  expr?: string
  /** One verdict per orders row (ids 1, 2, 3), when the step evaluates rows. */
  verdicts?: Verdict[]
  /** The value the query returned. */
  result?: string
  /** Whether the step reads the coupons table. */
  coupons?: boolean
}

const OUT = [
  'null = null|NULL',
  'coupon = null|0',
  'coupon is null|1',
  'coupon <> 10|1',
  'is distinct from 10|2',
  'not in coupons|0',
  'not exists|2',
  'count(*)|3',
  'count(coupon)|2',
  'sum of no rows|NULL',
  'coalesce|0',
]
const upTo = (n: number) => OUT.slice(0, n)

export const steps: Step[] = [
  {
    title: 'Three orders, one without a coupon',
    caption:
      'Order 2 has no coupon: its coupon is NULL, meaning unknown. The coupons table also holds a NULL. Watch what each kind of query does with them.',
    line: 7,
    out: [],
  },
  {
    title: 'NULL = NULL is not true',
    caption:
      'Comparing anything with NULL gives NULL, the third truth value: unknown. Two unknown values are not known to be equal, so even NULL = NULL is NULL.',
    line: 10,
    expr: 'null = null',
    result: 'NULL',
    out: upTo(1),
  },
  {
    title: '= null matches nothing',
    caption:
      'WHERE keeps a row only when the condition is true. coupon = null is unknown for every row, including order 2, so no row survives.',
    line: 12,
    expr: 'coupon = null',
    verdicts: ['unknown', 'unknown', 'unknown'],
    result: 'count 0',
    out: upTo(2),
  },
  {
    title: 'IS NULL asks the right question',
    caption: 'IS NULL never returns unknown: it is true or false. Order 2 is the one row it finds.',
    line: 14,
    expr: 'coupon is null',
    verdicts: ['false', 'true', 'false'],
    result: 'count 1',
    out: upTo(3),
  },
  {
    title: '<> drops the NULL row too',
    caption:
      '"Every order whose coupon isn\u2019t 10" sounds like orders 2 and 3. But NULL <> 10 is unknown, so order 2 quietly disappears from the result.',
    line: 18,
    expr: 'coupon <> 10',
    verdicts: ['false', 'unknown', 'true'],
    result: 'count 1',
    out: upTo(4),
  },
  {
    title: 'IS DISTINCT FROM treats NULL as a value',
    caption:
      'IS DISTINCT FROM compares as if NULL were an ordinary value: NULL is distinct from 10, and NULL is not distinct from NULL. Orders 2 and 3 match.',
    line: 20,
    expr: 'coupon is distinct from 10',
    verdicts: ['false', 'true', 'true'],
    result: 'count 2',
    out: upTo(5),
  },
  {
    title: 'NOT IN with a NULL returns nothing',
    caption:
      'x NOT IN (10, NULL) means x <> 10 AND x <> NULL. The second part is always unknown, so no row can be true. One NULL in the subquery empties the whole result.',
    line: 24,
    expr: 'coupon not in (10, NULL)',
    verdicts: ['false', 'unknown', 'unknown'],
    result: 'count 0',
    coupons: true,
    out: upTo(6),
  },
  {
    title: 'NOT EXISTS says what you meant',
    caption:
      'NOT EXISTS asks whether a matching coupon row exists, which is always true or false. Orders 2 and 3 have no match, so both are returned.',
    line: 27,
    expr: 'not exists (matching coupon)',
    verdicts: ['false', 'true', 'true'],
    result: 'count 2',
    coupons: true,
    out: upTo(7),
  },
  {
    title: 'count(*) and count(coupon) differ',
    caption:
      'count(*) counts rows: 3. count(coupon) counts non-NULL values: 2. Every aggregate except count(*) skips NULLs, so avg(coupon) averages two values, not three.',
    line: 31,
    expr: 'count(coupon)',
    verdicts: ['counted', 'skipped', 'counted'],
    result: 'count 2',
    out: upTo(9),
  },
  {
    title: 'The sum of no rows is NULL',
    caption:
      'No order has an id above 9. sum over zero rows is NULL, not 0, and NULL + 1 is NULL again. coalesce(sum(coupon), 0) turns it into the 0 you expected.',
    line: 35,
    expr: 'coalesce(sum(coupon), 0)',
    verdicts: ['false', 'false', 'false'],
    result: '0',
    out: upTo(11),
  },
  {
    title: 'Four habits',
    caption:
      'Test with IS NULL, compare with IS DISTINCT FROM, write NOT EXISTS instead of NOT IN, and coalesce aggregates that may see no rows. Or declare the column NOT NULL.',
    out: OUT,
  },
]
