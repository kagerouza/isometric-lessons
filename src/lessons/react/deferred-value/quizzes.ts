/** Quiz code and answers: language-neutral, verified with scripts/run-react.mjs (React 19.3). */
export const quizzes = [
  {
    code: `function App() {
  const [text, setText] = useState('');
  const query = useDeferredValue(text);
  return (
    <>
      <input value={text}
        onChange={(e) => setText(e.target.value)} />
      <List query={query} />
    </>
  );
}

function List({ query }) { // no memo
  console.log(\`List "\${query}"\`);
  return <p>{query}</p>;
}
// mount <App />, then type "a"`,
    answer: 'List "" · List "" · List "a"',
  },
  {
    code: `function Results({ query }) {
  const q = useDeferredValue(query, 'loading');
  console.log(\`Results "\${q}"\`);
  return <p>{q}</p>;
}

root.render(<Results query="cats" />);`,
    answer: 'Results "loading" · Results "cats"',
  },
  {
    code: `function App() {
  const [n, setN] = useState(0);
  const opts = useDeferredValue({ sort: 'asc' });
  console.log('render App', n);
  return (
    <button onClick={() => setN(n + 1)}>{n}</button>
  );
}
// mount <App />, then click the button once`,
    answer: 'render App 0 · render App 1 · render App 1',
  },
]
