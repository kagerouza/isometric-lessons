import type { BaseStep } from '../../../components/LessonPlayer'

// Verified with scripts/run-react.mjs (React 19), three runs, same output. The driver (hidden) renders
// <Racy q="r" />, waits 10 ms, renders <Racy q="re" />, waits 400 ms, then does the same with <Safe />.
// search() is a fake fetch: plain setTimeout with fixed delays, so the race happens the same way every run.
export const code = `import { useEffect, useState } from 'react';

// fake fetch: 'r' answers in 300 ms, 're' in 100 ms
const search = (q) => new Promise((ok) =>
  setTimeout(ok, q === 'r' ? 300 : 100, 'hits:' + q));

function Racy({ q }) {
  const [hits, setHits] = useState('-');
  useEffect(() => {
    console.log('fetch', q);
    search(q).then(setHits);
  }, [q]);
  console.log('Racy shows', hits);
  return <p>{hits}</p>;
}

function Safe({ q }) {
  const [hits, setHits] = useState('-');
  useEffect(() => {
    let ignore = false;
    console.log('fetch', q);
    search(q).then((h) => {
      if (ignore) console.log('drop', h);
      else setHits(h);
    });
    return () => { ignore = true; };
  }, [q]);
  console.log('Safe shows', hits);
  return <p>{hits}</p>;
}
// then: q="r", 10 ms later q="re"; Racy, then Safe`

export type Query = 'r' | 're'

/** flight: request sent, answer not back yet · ignored: its effect was cleaned up · dropped: answer thrown away */
export type ReqState = 'flight' | 'ignored' | 'dropped'

/** render: the component is rendering or its effect is running · idle: waiting */
export type CompState = 'render' | 'idle'

/** empty: nothing loaded · fresh: answer for the current query · stale: answer for an old query */
export type ScreenKind = 'empty' | 'fresh' | 'stale'

export interface Step extends BaseStep {
  comp: { name: 'Racy' | 'Safe'; q: Query; state: CompState }
  reqs: { id: string; q: Query; state: ReqState }[]
  screen: { id: string; text: string; kind: ScreenKind }
  clock: number
}

const RACY = ['Racy shows -', 'fetch r', 'Racy shows -', 'fetch re', 'Racy shows hits:re', 'Racy shows hits:r']
const SAFE = ['Safe shows -', 'fetch r', 'Safe shows -', 'fetch re', 'Safe shows hits:re', 'drop hits:r']

const racyEmpty = { id: 'racy-empty', text: 'shows -', kind: 'empty' } as const
const safeEmpty = { id: 'safe-empty', text: 'shows -', kind: 'empty' } as const

export const steps: Step[] = [
  {
    title: 'Racy mounts with q = "r"',
    caption: 'The user has typed "r". Racy renders with hits = "-" and logs it. Nothing has been fetched yet.',
    line: 13,
    comp: { name: 'Racy', q: 'r', state: 'render' },
    reqs: [],
    screen: racyEmpty,
    clock: 0,
    out: RACY.slice(0, 1),
  },
  {
    title: 'Effect: fetch "r"',
    caption:
      'After commit the effect runs and starts a request for "r". Its .then will call setHits whenever the answer arrives. The fake server takes 300 ms for this one.',
    line: 11,
    comp: { name: 'Racy', q: 'r', state: 'render' },
    reqs: [{ id: 'racy-r', q: 'r', state: 'flight' }],
    screen: racyEmpty,
    clock: 0,
    out: RACY.slice(0, 2),
  },
  {
    title: 'Typing: q becomes "re"',
    caption: '10 ms later the user types "e". Racy renders again with the new query. The "r" request is still on its way.',
    line: 13,
    comp: { name: 'Racy', q: 're', state: 'render' },
    reqs: [{ id: 'racy-r', q: 'r', state: 'flight' }],
    screen: racyEmpty,
    clock: 10,
    out: RACY.slice(0, 3),
  },
  {
    title: 'Effect: fetch "re"',
    caption:
      'q changed, so the effect runs again and starts a second request. There is no cleanup, so the first request is still wired to setHits. Two answers are now racing back.',
    line: 11,
    comp: { name: 'Racy', q: 're', state: 'render' },
    reqs: [
      { id: 'racy-r', q: 'r', state: 'flight' },
      { id: 'racy-re', q: 're', state: 'flight' },
    ],
    screen: racyEmpty,
    clock: 10,
    out: RACY.slice(0, 4),
  },
  {
    title: '110 ms: "re" answers first',
    caption: 'The newer request is the faster one. setHits("hits:re") renders Racy, and the screen matches what the user typed.',
    line: 11,
    comp: { name: 'Racy', q: 're', state: 'render' },
    reqs: [{ id: 'racy-r', q: 'r', state: 'flight' }],
    screen: { id: 'racy-re', text: 'shows hits:re', kind: 'fresh' },
    clock: 110,
    out: RACY.slice(0, 5),
  },
  {
    title: '300 ms: the old answer lands last',
    caption:
      'Now the slow "r" answer arrives and calls setHits("hits:r"). React has no idea it is old: it renders it. The box says "re", the results are for "r", and they stay that way.',
    line: 11,
    comp: { name: 'Racy', q: 're', state: 'render' },
    reqs: [],
    screen: { id: 'racy-r', text: 'shows hits:r', kind: 'stale' },
    clock: 300,
    out: RACY,
  },
  {
    title: 'Safe: same typing, with a cleanup',
    caption:
      'Same story, new component. Safe mounts with "r" and its effect starts the 300 ms request. This time the effect owns a local flag, ignore = false.',
    line: 21,
    comp: { name: 'Safe', q: 'r', state: 'render' },
    reqs: [{ id: 'safe-r', q: 'r', state: 'flight' }],
    screen: safeEmpty,
    clock: 0,
    out: [...RACY, ...SAFE.slice(0, 2)],
  },
  {
    title: 'q = "re": cleanup, then fetch',
    caption:
      'Before running the effect for "re", React runs the cleanup from the "r" effect: that closure sets its own ignore to true. Then the new effect starts "re" with a fresh flag.',
    line: 26,
    comp: { name: 'Safe', q: 're', state: 'render' },
    reqs: [
      { id: 'safe-r', q: 'r', state: 'ignored' },
      { id: 'safe-re', q: 're', state: 'flight' },
    ],
    screen: safeEmpty,
    clock: 10,
    out: [...RACY, ...SAFE.slice(0, 4)],
  },
  {
    title: '110 ms: "re" lands',
    caption: 'The "re" effect was never cleaned up, so its ignore is still false and setHits runs.',
    line: 24,
    comp: { name: 'Safe', q: 're', state: 'render' },
    reqs: [{ id: 'safe-r', q: 'r', state: 'ignored' }],
    screen: { id: 'safe-re', text: 'shows hits:re', kind: 'fresh' },
    clock: 110,
    out: [...RACY, ...SAFE.slice(0, 5)],
  },
  {
    title: '300 ms: the old answer is dropped',
    caption:
      'The "r" answer still arrives, but its closure sees ignore = true and throws it away. No setHits, no render: the screen keeps the answer for "re".',
    line: 23,
    comp: { name: 'Safe', q: 're', state: 'idle' },
    reqs: [{ id: 'safe-r', q: 'r', state: 'dropped' }],
    screen: { id: 'safe-re', text: 'shows hits:re', kind: 'fresh' },
    clock: 300,
    out: [...RACY, ...SAFE],
  },
]
