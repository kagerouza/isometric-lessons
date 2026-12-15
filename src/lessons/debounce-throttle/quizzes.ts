/**
 * Quiz code and answers: language-neutral. Each runs on the same fake clock as the lesson, so the output is the
 * same on every run (checked with scripts/check-dsa-lesson.mjs); answers are stdout, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `let now = 0, q = [];
const setTimeout = (fn, ms) => {
  const t = { at: now + ms, fn };
  q.push(t);
  return t;
};
const clearTimeout = (t) => {
  q = q.filter((x) => x !== t);
};
function advance(to) {
  for (let t; (t = q.filter((x) => x.at <= to)
    .sort((a, b) => a.at - b.at)[0]); ) {
    clearTimeout(t); now = t.at; t.fn();
  }
  now = to;
}

// Leading edge: fire at once, then stay quiet
// until no call has come for ms.
function debounceLeading(fn, ms) {
  let timer = null;
  return (...args) => {
    if (timer === null) fn(...args);
    clearTimeout(timer);
    timer = setTimeout(() => { timer = null; }, ms);
  };
}

const d = debounceLeading(
  (x) => console.log(\`t=\${now}\`, x), 100);
const burst = [[0, 'a'], [30, 'b'], [60, 'c'],
  [90, 'd'], [200, 'e']];
for (const [at, x] of burst) {
  advance(at); d(x);
}
advance(1000);`,
    answer: 't=0 a · t=200 e',
  },
  {
    code: `let now = 0, q = [];
const setTimeout = (fn, ms) => {
  const t = { at: now + ms, fn };
  q.push(t);
  return t;
};
function advance(to) {
  for (let t; (t = q.filter((x) => x.at <= to)
    .sort((a, b) => a.at - b.at)[0]); ) {
    q = q.filter((x) => x !== t);
    now = t.at; t.fn();
  }
  now = to;
}

// Throttle with a trailing call: the last
// dropped args run when the window ends.
function throttle(fn, ms) {
  let last = -Infinity, timer = null, saved;
  return (...args) => {
    saved = args;
    const wait = ms - (now - last);
    if (wait <= 0) { last = now; fn(...args); }
    else if (!timer) timer = setTimeout(() => {
      timer = null; last = now; fn(...saved);
    }, wait);
  };
}

const t = throttle(
  (x) => console.log(\`t=\${now}\`, x), 100);
const burst = [[0, 'a'], [30, 'b'], [60, 'c'],
  [90, 'd'], [200, 'e']];
for (const [at, x] of burst) {
  advance(at); t(x);
}
advance(1000);`,
    answer: 't=0 a · t=100 d · t=200 e',
  },
  {
    code: `let now = 0, q = [];
const setTimeout = (fn, ms) => {
  const t = { at: now + ms, fn };
  q.push(t);
  return t;
};
const clearTimeout = (t) => {
  q = q.filter((x) => x !== t);
};
function advance(to) {
  for (let t; (t = q.filter((x) => x.at <= to)
    .sort((a, b) => a.at - b.at)[0]); ) {
    clearTimeout(t); now = t.at; t.fn();
  }
  now = to;
}
function debounce(fn, ms) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}

// "Autosave the draft 500 ms after typing stops."
const server = [];
const autosave = debounce(
  (text) => server.push(text), 500);

advance(0); autosave('h');
advance(100); autosave('hi');
advance(1000); autosave('hi!');
advance(1200); // the user closes the tab here
console.log('saved', server, 'pending', q.length);`,
    answer: "saved [ 'hi' ] pending 1",
  },
]
