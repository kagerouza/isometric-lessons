/** Quiz code and answers: language-neutral, verified with scripts/run-react.mjs (React 19). */
export const quizzes = [
  {
    code: `function Layout({ children }) {
  const [n, setN] = useState(0);
  console.log('render Layout');
  return <div onClick={() => setN(n + 1)}>{children}</div>;
}

function Heavy() {
  console.log('render Heavy');
  return <p>heavy</p>;
}

function App() {
  console.log('render App');
  return <Layout><Heavy /></Layout>;
}
// mount <App />, then click the paragraph once`,
    answer: 'mount: render App, render Layout, render Heavy · click: render Layout',
  },
  {
    code: `const Chart = memo(function Chart({ style }) {
  console.log('render Chart');
  return null;
});

function App() {
  const [n, setN] = useState(0);
  return (
    <>
      <button onClick={() => setN(n + 1)}>{n}</button>
      <Chart style={{ color: 'red' }} />
    </>
  );
}
// mount <App />, then click the button twice`,
    answer: 'render Chart ×3',
  },
  {
    code: `function App() {
  const [n, setN] = useState(0);
  console.log('render App', n);
  return <button onClick={() => setN(0)}>{n}</button>;
}
// mount <App />, then click the button twice`,
    answer: 'render App 0 (once, on mount)',
  },
]
