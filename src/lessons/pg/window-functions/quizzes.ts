/**
 * Quiz code and answers: language-neutral. Each was run three times on PostgreSQL 18 with scripts/check-pg.mjs (a fresh
 * database per run, identical output); answers are the printed lines, each line's indent dropped, joined with " · ".
 */
export const quizzes = [
  {
    code: `\\t \\a
create table scores (name text, pts int);
insert into scores values ('ana', 90),
  ('ben', 90), ('dan', 80), ('cem', 70);
select name, pts,
  sum(pts) over (order by pts desc) as total
from scores order by pts desc, name;`,
    answer: "ana|90|180 · ben|90|180 · dan|80|260 · cem|70|330",
  },
  {
    code: `\\t \\a
create table scores (name text, team text, pts int);
insert into scores values
  ('ana', 'red', 90), ('ben', 'red', 90),
  ('dan', 'blue', 80), ('eli', 'blue', 60);
-- the PR: one prize winner per team
create view winners as
  select team, name from (
    select team, name, row_number() over (
      partition by team order by pts desc) as n
    from scores) s
  where n = 1;
select * from winners order by team;
-- later, ana's row is updated (nothing changes)
update scores set pts = pts where name = 'ana';
select * from winners order by team;`,
    answer: "blue|dan · red|ana · blue|dan · red|ben",
  },
  {
    code: `\\t \\a
create table scores (name text, team text, pts int);
explain (costs off)
with red as (select * from scores
             where team = 'red')
select a.name, b.name from red a
  join red b on b.pts > a.pts;`,
    answer: "Nested Loop · Join Filter: (b.pts > a.pts) · CTE red · ->  Seq Scan on scores · Filter: (team = 'red'::text) · ->  CTE Scan on red a · ->  CTE Scan on red b",
  },
]
