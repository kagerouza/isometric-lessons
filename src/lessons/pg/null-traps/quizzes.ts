/**
 * Quiz code and answers: language-neutral. Each was run on PostgreSQL 18 through psql with scripts/check-pg.mjs (a
 * fresh database per run, three runs, same output); answers are the printed lines joined with " · ". \t \a turns on
 * one-value-per-line output and \set VERBOSITY terse leaves only the ERROR line of each error.
 */
export const quizzes = [
  {
    code: `\\t \\a
\\pset null NULL
select null and false, null or true, null and true;
select not null, null is null, null is not true;`,
    answer: 'f|t|NULL · NULL|t|t',
  },
  {
    code: `\\t \\a
create table customers (id int);
insert into customers values (1), (2), (3);
create table orders (customer_id int);
-- one guest checkout has no customer
insert into orders values (1), (null);

-- Customers who never ordered:
select count(*) from customers
  where id not in (select customer_id from orders);`,
    answer: '0',
  },
  {
    code: `\\t \\a
\\set VERBOSITY terse
create table a (email text unique);
insert into a values (null), (null);
select count(*) from a;

create table b (
  email text unique nulls not distinct
);
insert into b values (null);
insert into b values (null);
select count(*) from b;`,
    answer: '2 · ERROR:  duplicate key value violates unique constraint "b_email_key" · 1',
  },
]
