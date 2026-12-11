/** Quiz code and answers: language-neutral, verified with scripts/run-react.mjs (React 19). */
export const quizzes = [
  {
    code: `function App() {
  const [n, setN] = useState(0);
  console.log('render', n);
  const onClick = () => {
    setN(n + 5);
    setN(x => x + 1);
    setN(x => x * 2);
  };
  return <button onClick={onClick}>{n}</button>;
}
// mount <App />, then click once`,
    answer: 'render 0 · render 12',
  },
  {
    code: `function App() {
  const [a, setA] = useState(0);
  const [b, setB] = useState(0);
  console.log('render', a, b);
  const onClick = () => {
    setTimeout(() => {
      setA(1);
      setB(1);
      console.log('timer done');
    }, 100);
  };
  return <button onClick={onClick}>go</button>;
}
// mount <App />, click once, wait 100 ms`,
    answer: 'render 0 0 · timer done · render 1 1',
  },
  {
    code: `function App() {
  const [n, setN] = useState(0);
  console.log('render', n);
  const onClick = () => {
    setN(n + 1);
    console.log('right after', n);
    setTimeout(() => console.log('later', n), 100);
  };
  return <button onClick={onClick}>{n}</button>;
}
// mount <App />, click once, wait 100 ms`,
    answer: 'render 0 · right after 0 · render 1 · later 0',
  },
]
