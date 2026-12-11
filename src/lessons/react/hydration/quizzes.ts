/** Quiz code and answers: language-neutral, verified with scripts/run-react.mjs (React 19.3, jsdom). */
export const quizzes = [
  {
    code: `function Counter() {
  const [n, setN] = useState(0);
  return (
    <button onClick={() => setN(n + 1)}>
      clicked {n}
    </button>
  );
}

root.innerHTML = renderToString(<Counter />);
// the user clicks the button twice, then:
hydrateRoot(root, <Counter />);
// hydration finishes, the user clicks once more
console.log(root.textContent);`,
    answer: 'clicked 1',
  },
  {
    code: `function Stamp() {
  const env = typeof window === 'undefined'
    ? 'server' : 'client';
  return <p suppressHydrationWarning>{env}</p>;
}

root.innerHTML = renderToString(<Stamp />);
hydrateRoot(root, <Stamp />, {
  onRecoverableError: (e) => console.log('error'),
});
// after hydration:
console.log(root.textContent);`,
    answer: 'server (no error is logged)',
  },
  {
    code: `function Box() {
  const env = typeof window === 'undefined'
    ? 'server' : 'client';
  return <div className={env}>hi</div>;
}

root.innerHTML = renderToString(<Box />);
hydrateRoot(root, <Box />, {
  onRecoverableError: (e) => console.log('error'),
});
// after hydration:
console.log(root.innerHTML);`,
    answer: '<div class="server">hi</div> · onRecoverableError never runs',
  },
]
