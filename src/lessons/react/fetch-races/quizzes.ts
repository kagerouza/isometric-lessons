/** Quiz code and answers: language-neutral, verified with scripts/run-react.mjs (React 19), three runs each. */
export const quizzes = [
  {
    code: `// fake fetch that honours an AbortSignal
function search(q, signal) {
  return new Promise((ok, fail) => {
    const ms = q === 'a' ? 300 : 100;
    const t = setTimeout(ok, ms, q);
    signal.addEventListener('abort', () => {
      clearTimeout(t);
      fail(new Error('aborted ' + q));
    });
  });
}

function Results({ q }) {
  const [hits, setHits] = useState('-');
  useEffect(() => {
    const ctrl = new AbortController();
    search(q, ctrl.signal).then(setHits,
      (e) => console.log(e.message));
    return () => ctrl.abort();
  }, [q]);
  console.log('shows', hits);
}
// mount with q="a", 10 ms later q="ab"`,
    answer: 'shows - · shows - · aborted a · shows ab',
  },
  {
    code: `// fake fetch: a 300 ms, ab 100 ms, abc 200 ms
const ms = { a: 300, ab: 100, abc: 200 };
const search = (q) =>
  new Promise((ok) => setTimeout(ok, ms[q], q));

function Results({ q }) {
  const [hits, setHits] = useState('-');
  useEffect(() => {
    let ignore = false;
    search(q).then((h) => {
      if (ignore) console.log('drop', h);
      else setHits(h);
    });
    return () => { ignore = true; };
  }, [q]);
  console.log('shows', hits);
}
// q="a", then "ab" and "abc" 10 ms apart`,
    answer: 'shows - · shows - · shows - · drop ab · shows abc · drop a',
  },
  {
    code: `const search = (q) => new Promise((ok) =>
  setTimeout(ok, q === 'a' ? 300 : 100, q));

function Results({ q }) {
  const [hits, setHits] = useState('-');
  const mounted = useRef(true);
  useEffect(() => () => {
    mounted.current = false;
  }, []);
  useEffect(() => {
    search(q).then((h) => {
      if (mounted.current) setHits(h);
    });
  }, [q]);
  console.log('shows', hits);
}
// mount with q="a", 10 ms later q="ab"`,
    answer: 'No. shows - · shows - · shows ab · shows a: the stale answer still wins',
  },
]
