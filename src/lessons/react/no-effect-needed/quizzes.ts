/** Quiz code and answers: language-neutral, verified with scripts/run-react.mjs (React 19), three runs each. */
export const quizzes = [
  {
    code: `function Game() {
  const [card, setCard] = useState(null);
  const [gold, setGold] = useState(0);
  const [round, setRound] = useState(1);
  useEffect(() => {
    if (card) setGold((g) => g + 1);
  }, [card]);
  useEffect(() => {
    if (gold > 0) setRound((r) => r + 1);
  }, [gold]);
  console.log('render', card, gold, round);
  const play = () => setCard('gold');
  return <button onClick={play}>play</button>;
}
// mount <Game />, then click play once`,
    answer: 'render null 0 1 · render gold 0 1 · render gold 1 1 · render gold 1 2',
  },
  {
    code: `function Counter({ tab }) {
  const [n, setN] = useState(() => {
    console.log('init', tab);
    return 0;
  });
  console.log(tab, n);
  const add = () => setN(n + 1);
  return <button onClick={add}>+</button>;
}

function App({ tab }) {
  return <Counter key={tab} tab={tab} />;
}
// <App tab="a" />, click +, then tab="b", then "a"`,
    answer: 'init a · a 0 · a 1 · init b · b 0 · init a · a 0',
  },
  {
    code: `function Title({ first, last }) {
  const [full, setFull] = useState('');
  useEffect(() => {
    setFull(first + ' ' + last);
  }, [first, last]);
  console.log('render', JSON.stringify(full));
  return <h1>{full}</h1>;
}
// <Title first="Ada" last="Lovelace" />,
// then first="Grace" last="Hopper"`,
    answer: 'No. render "" · render "Ada Lovelace" · render "Ada Lovelace" · render "Grace Hopper"',
  },
]
