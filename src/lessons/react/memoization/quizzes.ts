/** Quiz code and answers: language-neutral, verified with scripts/run-react.mjs (React 19, no compiler). */
export const quizzes = [
  {
    code: `function App() {
  const [n, setN] = useState(0);
  const options = { size: 10 };
  const area = useMemo(() => {
    console.log('compute area');
    return options.size * options.size;
  }, [options]);
  return <button onClick={() => setN(n + 1)}>{area}</button>;
}
// mount <App />, then click twice`,
    answer: 'compute area ×3',
  },
  {
    code: `const Card = memo(function Card({ children }) {
  console.log('render Card');
  return <div>{children}</div>;
});

function App() {
  const [n, setN] = useState(0);
  return (
    <>
      <button onClick={() => setN(n + 1)}>{n}</button>
      <Card><b>title</b></Card>
    </>
  );
}
// mount <App />, then click twice`,
    answer: 'render Card ×3',
  },
  {
    code: `const Save = memo(function Save({ onSave }) {
  console.log('render Save');
  return <button onClick={onSave}>save</button>;
});

function App() {
  const [text, setText] = useState('a');
  const [n, setN] = useState(0);
  const onSave = useCallback(() => {
    console.log('saving', text);
  }, [text]);
  return (
    <>
      <button onClick={() => setN(n + 1)}>n</button>
      <button onClick={() => setText(text + 'b')}>edit</button>
      <Save onSave={onSave} />
    </>
  );
}
// mount, click "n", click "edit", click "save"`,
    answer: 'render Save · (n: nothing) · render Save · saving ab',
  },
]
