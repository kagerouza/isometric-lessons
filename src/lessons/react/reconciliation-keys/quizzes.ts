/** Quiz code and answers: language-neutral, verified with scripts/run-react.mjs (React 19). */
export const quizzes = [
  {
    code: `function Counter() {
  const [n, setN] = useState(0);
  console.log('Counter', n);
  return <button onClick={() => setN(n + 1)}>{n}</button>;
}

function App() {
  const [wide, setWide] = useState(false);
  return (
    <>
      <input type="checkbox" onClick={() => setWide(!wide)} />
      {wide ? (
        <section><Counter /></section>
      ) : (
        <div><Counter /></div>
      )}
    </>
  );
}
// mount <App />, click the button twice, then the checkbox`,
    answer: 'Counter 0 · Counter 1 · Counter 2 · Counter 0',
  },
  {
    code: `function Counter({ name }) {
  const [n, setN] = useState(0);
  console.log(name, n);
  return <button onClick={() => setN(n + 1)}>{n}</button>;
}

function App() {
  const [isA, setIsA] = useState(true);
  return (
    <>
      <input type="checkbox" onClick={() => setIsA(!isA)} />
      {isA ? <Counter name="A" /> : <Counter name="B" />}
    </>
  );
}
// mount <App />, click the button twice, then the checkbox`,
    answer: 'A 0 · A 1 · A 2 · B 2',
  },
  {
    code: `function Row({ label }) {
  const [done, setDone] = useState(false);
  console.log(label, done ? '✓' : '○');
  return <li onClick={() => setDone(true)}>{label}</li>;
}

function App() {
  const [items, setItems] = useState(['A', 'B', 'C']);
  return (
    <>
      <button onClick={() => setItems(items.slice(1))}>
        drop first
      </button>
      <ul>
        {items.map((it, i) => <Row key={i} label={it} />)}
      </ul>
    </>
  );
}
// mount <App />, click the row "A", then "drop first"`,
    answer: 'A ○ · B ○ · C ○ · A ✓ · B ✓ · C ○',
  },
]
