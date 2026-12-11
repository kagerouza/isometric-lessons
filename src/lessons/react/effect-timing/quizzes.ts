/** Quiz code and answers: language-neutral, verified with scripts/run-react.mjs (React 19). */
export const quizzes = [
  {
    code: `function App() {
  const [a, setA] = useState(0);
  const [b, setB] = useState(0);
  useEffect(() => console.log('no array'));
  useEffect(() => console.log('[]'), []);
  useEffect(() => console.log('[a]', a), [a]);
  return <button onClick={() => setB(b + 1)}>{b}</button>;
}
// mount <App />, then click the button once`,
    answer: 'mount: no array, [], [a] 0 · click: no array',
  },
  {
    code: `function Timer({ id }) {
  useEffect(() => {
    console.log('start', id);
    return () => console.log('stop', id);
  }, [id]);
  return null;
}

function App() {
  const [id, setId] = useState(1);
  const [on, setOn] = useState(true);
  return (
    <>
      <button onClick={() => setId(2)}>next</button>
      <button onClick={() => setOn(false)}>hide</button>
      {on && <Timer id={id} />}
    </>
  );
}
// mount <App />, click "next", then click "hide"`,
    answer: 'start 1 · stop 1, start 2 · stop 2',
  },
  {
    code: `function App() {
  const [n, setN] = useState(0);
  useEffect(() => console.log('effect', n), [n]);
  useLayoutEffect(() => console.log('layout', n), [n]);
  console.log('render', n);
  const onClick = () => {
    setN(1);
    console.log('handler done');
  };
  return <button onClick={onClick}>{n}</button>;
}
// mount <App />, then click the button once`,
    answer: 'render 0, layout 0, effect 0 · handler done, render 1, layout 1, effect 1',
  },
]
