/** Quiz code and answers: language-neutral, verified with scripts/run-react.mjs (React 19). */
export const quizzes = [
  {
    code: `function Hi() {
  console.log('Hi runs');
  return <p>hi</p>;
}

function App() {
  const a = <Hi />;
  const b = <Hi />;
  console.log('App returns');
  return <div>{a}</div>;
}
// mount <App />`,
    answer: 'App returns, Hi runs (once)',
  },
  {
    code: `function Counter({ label }) {
  const [n, setN] = useState(0);
  console.log('render', label, n);
  return (
    <button id={label} onClick={() => setN(n + 1)}>
      {n}
    </button>
  );
}

function App() {
  return (
    <>
      <Counter label="a" />
      <Counter label="b" />
    </>
  );
}
// mount <App />, then click button #a once`,
    answer: 'mount: render a 0, render b 0 · click: render a 1',
  },
  {
    code: `function Badge() {
  console.log('Badge runs');
  return <b>!</b>;
}

function App() {
  console.log('App start');
  const x = Badge();
  const y = <Badge />;
  console.log('App end');
  return <>{x}{y}</>;
}
// mount <App />`,
    answer: 'App start, Badge runs, App end, Badge runs',
  },
]
