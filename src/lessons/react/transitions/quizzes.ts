/** Quiz code and answers: language-neutral, verified with scripts/run-react.mjs (React 19). */
export const quizzes = [
  {
    code: `function App() {
  const [n, setN] = useState(0);
  const [isPending, startTransition] =
    useTransition();
  console.log('render', n, isPending);
  const go = () => startTransition(() => setN(1));
  return <button onClick={go}>{n}</button>;
}
// mount <App />, then click the button once`,
    answer: 'render 0 false · click: render 0 true, render 1 false',
  },
  {
    code: `function App() {
  const [a, setA] = useState(0);
  const [b, setB] = useState(0);
  const [, startTransition] = useTransition();
  console.log('render', a, b);
  function onClick() {
    startTransition(() => setA(1));
    setB(1);
  }
  return <button onClick={onClick}>go</button>;
}
// mount <App />, then click the button once`,
    answer: 'render 0 0 · click: render 0 1, render 1 1',
  },
  {
    code: `function App() {
  const [n, setN] = useState(0);
  const [isPending, startTransition] =
    useTransition();
  console.log('render', n, isPending);
  function onClick() {
    startTransition(() => {
      setTimeout(() => setN(1), 10);
    });
  }
  return <button onClick={onClick}>{n}</button>;
}
// mount <App />, then click the button once`,
    answer: 'render 0 false · click: render 0 true, render 0 false, render 1 false',
  },
]
