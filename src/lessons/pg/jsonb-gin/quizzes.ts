/**
 * Quiz code and answers: language-neutral. Each was run three times on PostgreSQL 18 with scripts/check-pg.mjs (a fresh
 * database per run, identical output); answers are the printed lines, each line's indent dropped, joined with " · ".
 */
export const quizzes = [
  {
    code: `\\t \\a
create table events (id int, body jsonb);
insert into events select g, case
    when g % 500 = 0
    then '{"type": "view", "coupon": "X"}'::jsonb
    else '{"type": "view"}'::jsonb end
  from generate_series(1, 20000) g;
create index on events
  using gin (body jsonb_path_ops);
analyze events;
explain (analyze, buffers off, costs off,
         timing off, summary off)
select id from events where body ? 'coupon';`,
    answer: "Seq Scan on events (actual rows=40.00 loops=1) · Filter: (body ? 'coupon'::text) · Rows Removed by Filter: 19960",
  },
  {
    code: `\\t \\a
create table events (id int, body jsonb);
-- three clients send the amount their own way
insert into events (id, body) values
  (1, '{"amount": 20}'),
  (2, '{"amount": "15"}'),
  (3, '{"amount": 12.5}');
-- the PR: revenue report
select sum((body ->> 'amount')::int)
  from events;`,
    answer: "ERROR:  invalid input syntax for type integer: \"12.5\"",
  },
  {
    code: `\\t \\a
create table events (id int, body jsonb);
insert into events values
  (1, '{"tags": ["sale", "new"], "n": 42}'),
  (2, '{"tags": ["new"], "n": 42.0}'),
  (3, '{"tags": "sale", "n": "42"}');
select 'tags', id from events
  where body @> '{"tags": ["sale"]}';
select 'n', id from events
  where body @> '{"n": 42}';`,
    answer: "tags|1 · n|1 · n|2",
  },
]
