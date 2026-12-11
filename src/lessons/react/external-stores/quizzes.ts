/** Quiz code and answers: language-neutral, verified with scripts/run-react.mjs (React 19). */
export const quizzes = [
  {
    code: `let state = { count: 0 };
const store = {
  subscribe: () => () => {},
  getSnapshot: () => ({ count: state.count }),
};

function Count() {
  const snap = useSyncExternalStore(
    store.subscribe, store.getSnapshot);
  console.log('render Count');
  return <p>{snap.count}</p>;
}
// mount <Count />`,
    answer:
      "Warning: 'The result of getSnapshot should be cached to avoid an infinite loop', then render Count again and again until React throws 'Maximum update depth exceeded'",
  },
  {
    code: `let state = { user: 'Ada', theme: 'light' };
const listeners = new Set();
const subscribe = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
const set = (patch) => {
  state = { ...state, ...patch };
  listeners.forEach((fn) => fn());
};

function User() {
  const user = useSyncExternalStore(
    subscribe, () => state.user);
  console.log('render User', user);
  return <p>{user}</p>;
}

function Theme() {
  const theme = useSyncExternalStore(
    subscribe, () => state.theme);
  console.log('render Theme', theme);
  return (
    <button onClick={() => set({ theme: 'dark' })}>
      {theme}
    </button>
  );
}
// mount <><User /><Theme /></>, click the button`,
    answer: 'mount: render User Ada, render Theme light · click: render Theme dark',
  },
  {
    code: `let count = 0;
const listeners = new Set();
const store = {
  subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
  getSnapshot: () => count,
};

function App() {
  const n = useSyncExternalStore(
    store.subscribe, store.getSnapshot);
  console.log('render', n);
  return <button onClick={() => count++}>{n}</button>;
}
// mount <App />, then click the button twice`,
    answer: 'render 0 (once, on mount); the button still shows 0 while count is 2',
  },
]
