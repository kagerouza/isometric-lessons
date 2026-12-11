/** Quiz code and answers: language-neutral, verified with scripts/run-react.mjs (React 19). */
export const quizzes = [
  {
    code: `function App() {
  const ref = useRef(0);
  const [, setTick] = useState(0);
  console.log('render', ref.current);
  return (
    <>
      <button onClick={() => { ref.current += 1; }}>+1</button>
      <button onClick={() => setTick((t) => t + 1)}>
        refresh
      </button>
    </>
  );
}
// mount <App />, click "+1" three times, then "refresh"`,
    answer: 'render 0 · render 3',
  },
  {
    code: `function App() {
  const [show, setShow] = useState(true);
  const box = useRef(null);
  useEffect(() => {
    console.log('after commit:', box.current?.tagName ?? null);
  });
  return (
    <>
      <button onClick={() => setShow(!show)}>toggle</button>
      {show && <p ref={box}>hi</p>}
    </>
  );
}
// mount <App />, then click "toggle" once`,
    answer: 'after commit: P · after commit: null',
  },
  {
    code: `function App() {
  const [n, setN] = useState(0);
  const ref = useRef(0);
  let plain = 0;
  const onClick = () => {
    ref.current += 1;
    plain += 1;
    setN(n + 1);
  };
  console.log('ref', ref.current, 'plain', plain);
  return <button onClick={onClick}>+1</button>;
}
// mount <App />, then click twice`,
    answer: 'ref 0 plain 0 · ref 1 plain 0 · ref 2 plain 0',
  },
]
