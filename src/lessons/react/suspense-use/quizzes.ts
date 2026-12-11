/** Quiz code and answers: language-neutral, verified with scripts/run-react.mjs (React 19.3). */
export const quizzes = [
  {
    code: `const fetchName = () =>
  new Promise((r) => setTimeout(r, 50, 'Ada'));

function Name() {
  console.log('render Name');
  const name = use(fetchName());
  return <p>{name}</p>;
}

function App() {
  return (
    <Suspense fallback={<p>loading…</p>}>
      <Name />
    </Suspense>
  );
}
// mount <App />, then wait 400 ms`,
    answer: 'render Name, again and again (8× in 400 ms) · the screen stays on loading…',
  },
  {
    code: `const p = new Promise((r) =>
  setTimeout(r, 100, 'hi'));

function Log({ t }) {
  console.log('fallback', t);
  return null;
}

function Header() {
  console.log('render Header');
  return <h1>Blog</h1>;
}

function Comments() {
  console.log('render Comments');
  return <p>{use(p)}</p>;
}

function App() {
  return (
    <Suspense fallback={<Log t="outer" />}>
      <Header />
      <Suspense fallback={<Log t="inner" />}>
        <Comments />
      </Suspense>
    </Suspense>
  );
}
// mount <App />: which fallback is logged,
// and is the heading on screen while Comments waits?`,
    answer: 'fallback inner (outer never logs) · yes: <h1>Blog</h1> shows while Comments waits',
  },
  {
    code: `const p = Promise.resolve('Ada'); // already resolved

function Name() {
  console.log('render Name');
  return <p>{use(p)}</p>;
}

function Spinner() {
  console.log('fallback');
  return null;
}

root.render(
  <Suspense fallback={<Spinner />}>
    <Name />
  </Suspense>
);`,
    answer: 'render Name, fallback, render Name',
  },
]
