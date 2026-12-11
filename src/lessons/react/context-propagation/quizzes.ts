/** Quiz code and answers: language-neutral, verified with scripts/run-react.mjs (React 19). */
export const quizzes = [
  {
    code: `const Ctx = createContext(null);

function App() {
  const [n, setN] = useState(0);
  return (
    <Ctx value={{ user: 'Ada' }}>
      <button onClick={() => setN(n + 1)}>{n}</button>
      <Name />
    </Ctx>
  );
}

const Name = memo(function Name() {
  const { user } = useContext(Ctx);
  console.log('render Name', user);
  return <p>{user}</p>;
});
// mount <App />, then click the button twice`,
    answer: 'render Name Ada ×3',
  },
  {
    code: `const Lang = createContext('en');

function Show({ where }) {
  const lang = useContext(Lang);
  console.log(where, lang);
  return null;
}

function App() {
  const [lang, setLang] = useState('az');
  return (
    <>
      <Lang value={lang}>
        <Show where="inside" />
      </Lang>
      <Show where="outside" />
      <button onClick={() => setLang('fr')} />
    </>
  );
}
// mount <App />, then click the button once`,
    answer: 'mount: inside az, outside en · click: inside fr, outside en',
  },
  {
    code: `const Ctx = createContext(null);

function App() {
  const [n, setN] = useState(0);
  const [user] = useState('Ada');
  const value = useMemo(() => ({ user }), [user]);
  return (
    <Ctx value={value}>
      <button onClick={() => setN(n + 1)}>{n}</button>
      <Name />
    </Ctx>
  );
}

const Name = memo(function Name() {
  const { user } = useContext(Ctx);
  console.log('render Name', user);
  return <p>{user}</p>;
});
// mount <App />, then click the button twice`,
    answer: 'render Name Ada (once, on mount)',
  },
]
