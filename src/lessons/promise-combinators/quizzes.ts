/**
 * Quiz code and answers: language-neutral. Fixed timer delays make the order deterministic; each was run three times
 * in Node 20 with identical output (scripts/check-dsa-lesson.mjs). Answers are stdout, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `const wait = (ms, v) =>
  new Promise((ok) => setTimeout(() => ok(v), ms));

const slow = wait(20, 'slow');
const fast = wait(10, 'fast');
Promise.all([slow, 'plain', fast])
  .then((v) => console.log(v));
Promise.race([])
  .then(() => console.log('race done'));
Promise.any([])
  .catch((e) => console.log(e.name));`,
    answer: "AggregateError · [ 'slow', 'plain', 'fast' ]",
  },
  {
    code: `let ran = 0;
const job = (ms, bad) => new Promise((ok, no) =>
  setTimeout(() => {
    ran++;
    bad ? no(Error('boom')) : ok(ms);
  }, ms));

Promise.all([job(10), job(20, true), job(30)])
  .catch((e) => console.log(e.message, 'ran', ran));
setTimeout(() => console.log('later ran', ran), 50);`,
    answer: 'boom ran 2 · later ran 3',
  },
  {
    code: `const db = [];
const save = (x) => new Promise((ok) =>
  setTimeout(() => { db.push(x); ok(); }, 10));

// "Save every item, then report."
async function saveAll(items) {
  items.forEach(async (x) => {
    await save(x);
  });
  console.log('done, saved', db.length);
}

saveAll([1, 2, 3]).then(() =>
  console.log('awaited, saved', db.length));
setTimeout(() =>
  console.log('later', db.length), 50);`,
    answer: 'done, saved 0 · awaited, saved 0 · later 3',
  },
]
