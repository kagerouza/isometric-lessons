/** Quiz code and answers: language-neutral, verified with scripts/run-react.mjs (React 19). */
export const quizzes = [
  {
    code: `function App() {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const id = setInterval(() => {
      setCount(count + 1);
    }, 1000);
    return () => clearInterval(id);
  }, []);
  return <p>{count}</p>;
}
// mount <App />, wait 3 seconds: what does <p> show?`,
    answer: '1',
  },
  {
    code: `function App() {
  const [count, setCount] = useState(0);
  const report = () => {
    setTimeout(() => console.log('count was', count), 1000);
  };
  return (
    <>
      <button onClick={report}>report</button>
      <button onClick={() => setCount(count + 1)}>
        {count}
      </button>
    </>
  );
}
// click "report", then the counter 3 times, wait 1 s`,
    answer: 'count was 0',
  },
  {
    code: `function App() {
  const [count, setCount] = useState(0);
  const latest = useRef(count);
  useEffect(() => {
    latest.current = count;
  });
  useEffect(() => {
    const id = setInterval(() => {
      console.log(count, latest.current);
    }, 1000);
    return () => clearInterval(id);
  }, []);
  return <button onClick={() => setCount(count + 1)}>+1</button>;
}
// mount <App />, click twice, wait 1 s`,
    answer: '0 2',
  },
]
