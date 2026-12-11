/** Quiz code and answers: language-neutral, verified with scripts/run-react.mjs (React 19). */
export const quizzes = [
  {
    code: `function Child() {
  useEffect(() => {
    console.log('Child effect');
    return () => console.log('Child cleanup');
  }, []);
  return <p>child</p>;
}

function App() {
  useEffect(() => {
    console.log('App effect');
    return () => console.log('App cleanup');
  }, []);
  return <Child />;
}
// mount <App />, then root.unmount()`,
    answer: 'mount: Child effect, App effect · unmount: App cleanup, Child cleanup',
  },
  {
    code: `function App() {
  const [n, setN] = useState(0);
  console.log('render', n);
  useEffect(() => {
    console.log('effect', n);
    return () => console.log('cleanup', n);
  });
  return (
    <button onClick={() => setN(n + 1)}>{n}</button>
  );
}
// mount <App />, then click the button twice`,
    answer: 'render 0, effect 0, render 1, cleanup 0, effect 1, render 2, cleanup 1, effect 2',
  },
  {
    code: `function Box({ id }) {
  useEffect(() => {
    console.log('mount', id);
    return () => console.log('unmount', id);
  }, []);
  return <p>{id}</p>;
}

function App() {
  const [id, setId] = useState(1);
  return (
    <div onClick={() => setId(2)}>
      <Box key={id} id={id} />
    </div>
  );
}
// mount <App />, then click the paragraph once`,
    answer: 'mount 1 · click: unmount 1, mount 2',
  },
]
