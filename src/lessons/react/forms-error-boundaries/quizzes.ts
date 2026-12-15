/** Quiz code and answers: language-neutral, verified with scripts/run-react.mjs (React 19), three runs each.
 * Quiz 3: Node, not the page, sees the unhandled rejection, so the hidden driver forwards it to window as an
 * unhandledrejection event (what a browser does). */
export const quizzes = [
  {
    code: `function Field() {
  const ref = useRef(null);
  const log = (e) =>
    console.log('change', e.target.value);
  const read = () =>
    console.log('value', ref.current.value);
  return (<>
    <input ref={ref} value="Ada" onChange={log} />
    <button onClick={read}>read</button>
  </>);
}
// mount <Field />, type "Adam", then click read`,
    answer: 'change Adam · value Ada',
  },
  {
    code: `class Boundary extends Component {
  state = { error: null };
  static getDerivedStateFromError(error) {
    console.log('fallback for', error.message);
    return { error };
  }
  render() {
    if (!this.state.error) return this.props.children;
    return null;
  }
}

function Chart() {
  console.log('render Chart');
  useEffect(() => {
    console.log('effect');
    throw new Error('no canvas');
  }, []);
  return <canvas />;
}
// mount <Boundary><Chart /></Boundary>`,
    answer: 'render Chart · effect · fallback for no canvas (then React logs the caught error)',
  },
  {
    code: `class Boundary extends Component {
  state = { error: null };
  static getDerivedStateFromError(error) {
    console.log('fallback for', error.message);
    return { error };
  }
  render() {
    if (!this.state.error) return this.props.children;
    return <p>Could not save</p>;
  }
}
const api = async () => { throw new Error('503'); };

function Profile() {
  const [msg, setMsg] = useState('');
  const save = async () => {
    await api();
    setMsg('saved');
  };
  console.log('render', JSON.stringify(msg));
  return <button onClick={save}>save</button>;
}
window.addEventListener('unhandledrejection', (e) =>
  console.log('unhandled', e.reason.message));
// mount <Boundary><Profile /></Boundary>, click save`,
    answer: 'No. render "" · unhandled 503: no fallback, the button just does nothing',
  },
]
