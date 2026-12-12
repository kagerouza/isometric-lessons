import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run on PostgreSQL 18 with node-postgres 8 (`node scripts/check-pg-lesson.mjs src/lessons/pg/n-plus-one`, a fresh
 * database per run). Output copied verbatim, identical over three runs. q() counts every call to db.query, so
 * "round trips" is a count, not a timing.
 */
export const code = `const { Client } = require('pg')
const db = new Client()
let trips = 0
const q = async (text, ...v) => {
  trips++
  return (await db.query(text, v)).rows
}
async function report(label, load) {
  trips = 0
  const posts = await load()
  const first = posts[0].author
  console.log(\`\${label}: \${posts.length} posts,\`,
    \`first by \${first}, round trips: \${trips}\`)
}

async function main() {
  await db.connect()
  await db.query(\`
    create table authors (id int, name text);
    create table posts (id int, author_id int);
    insert into authors select g, 'a' || g
      from generate_series(1, 4) g;
    insert into posts select g, g % 4 + 1
      from generate_series(1, 20) g\`)
  const all = 'select * from posts order by id'

  await report('one by one', async () => {
    const posts = await q(all)
    for (const p of posts) {
      const [a] = await q(
        'select name from authors where id = $1',
        p.author_id)
      p.author = a.name
    }
    return posts
  })
  await report('join', () => q(\`select p.*,
    a.name as author from posts p join authors a
    on a.id = p.author_id order by p.id\`))
  await report('batch', async () => {
    const posts = await q(all)
    const authors = await q(
      'select * from authors where id = any($1)',
      posts.map((p) => p.author_id))
    const name = new Map(
      authors.map((a) => [a.id, a.name]))
    for (const p of posts)
      p.author = name.get(p.author_id)
    return posts
  })
  await db.end()
}
main()`

/** The three ways of loading posts with their authors, in the order the sample runs them. */
export type Way = 'one' | 'join' | 'batch'

export interface Step extends BaseStep {
  /** Round trips counted so far for each way that has run. */
  trips: Partial<Record<Way, number>>
  /** The way this step is about. */
  focus?: Way
  /** What the app holds right now, as a label on its pad. */
  app?: string
}

const O1 = 'one by one: 20 posts, first by a2, round trips: 21'
const O2 = 'join: 20 posts, first by a2, round trips: 1'
const O3 = 'batch: 20 posts, first by a2, round trips: 2'

export const steps: Step[] = [
  {
    title: 'Posts and their authors',
    caption:
      'Four authors, twenty posts. The page needs every post with its author\u2019s name. q() counts each query sent, which is one round trip to the server and back.',
    line: 24,
    trips: {},
    out: [],
  },
  {
    title: 'First, the list',
    caption:
      'One query fetches all 20 posts. One round trip so far. Each post has only an author_id; the names are in another table.',
    line: 28,
    trips: { one: 1 },
    focus: 'one',
    app: '20 posts',
    out: [],
  },
  {
    title: 'Then one query per post',
    caption:
      'The loop awaits a query for each post\u2019s author: 20 more round trips, one after another. That is N+1: one query for the list, plus N for the rows in it.',
    line: 30,
    trips: { one: 21 },
    focus: 'one',
    app: 'posts + names',
    out: [],
  },
  {
    title: 'It grows with the data',
    caption:
      'Only 4 distinct authors, yet 20 lookups: the same author is fetched again and again. A page of 1000 posts would send 1001 queries. Each one waits a full network round trip.',
    line: 13,
    trips: { one: 21 },
    focus: 'one',
    app: 'posts + names',
    out: [O1],
  },
  {
    title: 'A join: one round trip',
    caption:
      'The join asks the database to match posts to authors itself and send back finished rows. Same 20 posts, same first author, one round trip.',
    line: 39,
    trips: { one: 21, join: 1 },
    focus: 'join',
    app: 'joined rows',
    out: [O1, O2],
  },
  {
    title: 'Batch: the list first',
    caption:
      'When a join is awkward (a different service, an ORM relation, a cache), fetch the list first, exactly as before.',
    line: 41,
    trips: { one: 21, join: 1, batch: 1 },
    focus: 'batch',
    app: '20 posts',
    out: [O1, O2],
  },
  {
    title: 'Then every author at once',
    caption:
      'Collect the author ids and send them as one array: where id = any($1). One query returns all 4 authors, however many posts there are.',
    line: 43,
    trips: { one: 21, join: 1, batch: 2 },
    focus: 'batch',
    app: 'posts+authors',
    out: [O1, O2],
  },
  {
    title: 'Stitch them in memory',
    caption:
      'A Map from id to name joins the two lists in JavaScript. Two round trips, and that number stays at two for 20 posts or 20 000.',
    line: 48,
    trips: { one: 21, join: 1, batch: 2 },
    focus: 'batch',
    app: 'posts + names',
    out: [O1, O2, O3],
  },
  {
    title: 'Count queries, not rows',
    caption:
      'All three return the same data. When you review data-loading code, look for a query inside a loop, including the hidden one an ORM runs when you touch a relation.',
    trips: { one: 21, join: 1, batch: 2 },
    out: [O1, O2, O3],
  },
]
