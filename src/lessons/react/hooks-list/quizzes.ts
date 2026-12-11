/** Quiz code and answers: language-neutral, verified with scripts/run-react.mjs (React 19, development build). */
export const quizzes = [
  {
    code: `function Badge({ show }) {
  const [n] = useState(1);
  console.log('Badge', show);
  if (!show) return null;
  const [m] = useState(2);
  return <b>{n + m}</b>;
}

function App() {
  const [show, setShow] = useState(false);
  return (
    <>
      <button onClick={() => setShow(true)}>show</button>
      <Badge show={show} />
    </>
  );
}
// mount <App />, then click once`,
    answer:
      'Badge false · Badge true · hook-order warning · Badge true · Error: Rendered more hooks than during the previous render. · the root unmounts',
  },
  {
    code: `function Pair({ flip }) {
  let a, b;
  if (flip) {
    [b] = useState('B');
    [a] = useState('A');
  } else {
    [a] = useState('A');
    [b] = useState('B');
  }
  console.log(a, b);
  return null;
}

function App() {
  const [flip, setFlip] = useState(false);
  return (
    <>
      <button onClick={() => setFlip(true)}>flip</button>
      <Pair flip={flip} />
    </>
  );
}
// mount <App />, then click once`,
    answer: 'A B · B A (no warning, no error)',
  },
  {
    code: `function useCounter() {
  const [n, setN] = useState(0);
  return [n, () => setN(n + 1)];
}

function App() {
  const [a, incA] = useCounter();
  const [b, incB] = useCounter();
  console.log('render', a, b);
  return (
    <>
      <button onClick={incA}>a</button>
      <button onClick={incB}>b</button>
    </>
  );
}
// mount <App />, click a twice, then b once`,
    answer: 'render 0 0 · render 1 0 · render 2 0 · render 2 1',
  },
]
