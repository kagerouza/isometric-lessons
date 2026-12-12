/**
 * Quiz code and answers: language-neutral. Each was run on PostgreSQL 18 through psql with scripts/check-pg.mjs (a
 * fresh database per run, three runs, same output); answers are the printed lines joined with " · ". \t \a turns on
 * one-value-per-line output and \set VERBOSITY terse leaves only the ERROR line of each error.
 */
export const quizzes = [
  {
    code: `\\t \\a
\\set VERBOSITY terse
create table items (
  name text not null,
  qty int check (qty >= 0)
);
insert into items values (null, 1);
insert into items values ('pen', -1);
insert into items values ('pen', null);
select count(*) from items;`,
    answer: 'ERROR:  null value in column "name" of relation "items" violates not-null constraint · ERROR:  new row for relation "items" violates check constraint "items_qty_check" · 1',
  },
  {
    code: `\\t \\a
\\set VERBOSITY terse
-- Emails must be unique, ignoring case.
create table users (email text unique);
insert into users values ('ana@x.com');
insert into users values ('Ana@X.com');
select count(*) from users;

create table users2 (email text);
create unique index on users2 (lower(email));
insert into users2 values ('ana@x.com');
insert into users2 values ('Ana@X.com');`,
    answer: '2 · ERROR:  duplicate key value violates unique constraint "users2_lower_idx"',
  },
  {
    code: `\\t \\a
\\set VERBOSITY terse
create table orders (id int primary key);
create table lines (
  order_id int references orders (id),
  sku text
);
insert into orders values (1);
insert into lines values (1, 'pen'), (2, 'ink');
insert into lines values (1, 'ink');
delete from orders where id = 1;
select count(*) from lines;`,
    answer: 'ERROR:  insert or update on table "lines" violates foreign key constraint "lines_order_id_fkey" · ERROR:  update or delete on table "orders" violates foreign key constraint "lines_order_id_fkey" on table "lines" · 1',
  },
]
