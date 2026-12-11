/** Quiz code and answers: language-neutral, verified with scripts/run-react.mjs (React 19). */
export const quizzes = [
  {
    code: `function Leaf({ id }) {
  console.log('render', id);
  useLayoutEffect(() => console.log('commit', id));
  return <i>{id}</i>;
}

function App() {
  console.log('render App');
  useLayoutEffect(() => console.log('commit App'));
  return (
    <>
      <Leaf id="a" />
      <Leaf id="b" />
    </>
  );
}
// mount <App />`,
    answer: 'render App, render a, render b, commit a, commit b, commit App',
  },
  {
    code: `let first;

function App() {
  const [n, setN] = useState(0);
  const ref = useRef(null);
  useLayoutEffect(() => {
    first ??= ref.current;
    console.log(n, ref.current === first);
  });
  return (
    <button ref={ref} onClick={() => setN(n + 1)}>
      {n}
    </button>
  );
}
// mount <App />, then click the button twice`,
    answer: '0 true, 1 true, 2 true',
  },
  {
    code: `function Field() {
  useEffect(() => {
    console.log('Field mounted');
    return () => console.log('Field unmounted');
  }, []);
  return <input />;
}

function App() {
  const [wide, setWide] = useState(false);
  return (
    <main onClick={() => setWide(true)}>
      {wide ? (
        <section><Field /></section>
      ) : (
        <div><Field /></div>
      )}
    </main>
  );
}
// mount <App />, then click the input once`,
    answer: 'Field mounted · click: Field unmounted, Field mounted',
  },
]
