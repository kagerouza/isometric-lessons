import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Verified with scripts/run-react.mjs (React 19, jsdom). Mount logs 4 lines, the click logs 5.
 * Timing check (same runner): on mount, useEffect ran in a later task than render + layout, so the
 * browser could paint in between. On the click (a discrete event) React flushed the passive effects
 * in the same microtask as the commit, before any paint could happen. jsdom does not paint, so the
 * paint steps are conceptual; the log order is real.
 */
export const code = `import { useState, useEffect, useLayoutEffect }
  from 'react';

function App() {
  const [n, setN] = useState(0);
  console.log('render', n);

  useLayoutEffect(() => {
    const text = document.body.textContent;
    console.log('layout', n, 'DOM shows', text);
    return () => console.log('layout cleanup', n);
  }, [n]);

  useEffect(() => {
    console.log('effect', n);
    return () => console.log('effect cleanup', n);
  }, [n]);

  useEffect(() => {
    console.log('effect [] once');
  }, []);

  return (
    <button onClick={() => setN(n + 1)}>{n}</button>
  );
}

root.render(<App />); // then: one click`

export type Phase = 'render' | 'commit' | 'layout' | 'paint' | 'effects'

/** One thing per phase lane: the component, the DOM, the layout effect, the screen, two effects. */
export type Unit = 'app' | 'dom' | 'layout' | 'screen' | 'effN' | 'effOnce'

/** idle: waiting · run: running now · done: ran in this pass · skip: deps unchanged · dirty: update queued */
export type UnitState = 'idle' | 'run' | 'done' | 'skip' | 'dirty'

export interface Step extends BaseStep {
  phase?: Phase
  units: Partial<Record<Unit, { state: UnitState; label: string }>>
}

const M = ['render 0', 'layout 0 DOM shows 0', 'effect 0', 'effect [] once']
const C = ['render 1', 'layout cleanup 0', 'layout 1 DOM shows 1', 'effect cleanup 0', 'effect 1']

const u = (state: UnitState, label: string) => ({ state, label })

export const steps: Step[] = [
  {
    title: 'root.render(<App />)',
    caption: 'Every update travels the same pipeline: render, commit, layout effects, paint, effects. Watch which lane each log line comes from.',
    line: 28,
    units: {},
    out: [],
  },
  {
    title: 'Render: App runs',
    caption: 'React calls App. It reads n = 0 and logs. Rendering only computes what the UI should be; the page is still empty.',
    line: 6,
    phase: 'render',
    units: { app: u('run', 'App n=0') },
    out: M.slice(0, 1),
  },
  {
    title: 'Effects are recorded, not run',
    caption:
      'useLayoutEffect and both useEffect calls hand React a function and a dependency array. React stores them on the fiber. None of them runs during render.',
    line: 8,
    phase: 'render',
    units: {
      app: u('run', 'App n=0'),
      layout: u('idle', 'layout[n]'),
      effN: u('idle', 'effect[n]'),
      effOnce: u('idle', 'effect[]'),
    },
    out: M.slice(0, 1),
  },
  {
    title: 'Commit: the DOM changes',
    caption: 'React creates the <button> and inserts it. The DOM now holds "0", but the screen has not been painted yet.',
    line: 24,
    phase: 'commit',
    units: {
      app: u('done', 'App n=0'),
      dom: u('run', '<button>0'),
      screen: u('idle', 'blank'),
      layout: u('idle', 'layout[n]'),
      effN: u('idle', 'effect[n]'),
      effOnce: u('idle', 'effect[]'),
    },
    out: M.slice(0, 1),
  },
  {
    title: 'useLayoutEffect runs',
    caption:
      'Still inside the commit, before the browser paints. The DOM already says "0", so this is where you measure elements or fix layout without a visible flicker.',
    line: 10,
    phase: 'layout',
    units: {
      app: u('done', 'App n=0'),
      dom: u('done', '<button>0'),
      screen: u('idle', 'blank'),
      layout: u('run', 'layout[n]'),
      effN: u('idle', 'effect[n]'),
      effOnce: u('idle', 'effect[]'),
    },
    out: M.slice(0, 2),
  },
  {
    title: 'Paint',
    caption:
      'React gives the thread back. The browser paints and the user sees 0. The passive effects wait for a later task; on a first render React generally lets paint happen first.',
    line: 24,
    phase: 'paint',
    units: {
      app: u('done', 'App n=0'),
      dom: u('done', '<button>0'),
      screen: u('run', 'shows 0'),
      layout: u('done', 'layout[n]'),
      effN: u('idle', 'effect[n]'),
      effOnce: u('idle', 'effect[]'),
    },
    out: M.slice(0, 2),
  },
  {
    title: 'useEffect [n] runs',
    caption: 'Now the passive effects run, in the order they were declared. This is the place for subscriptions, timers and fetching.',
    line: 15,
    phase: 'effects',
    units: {
      app: u('done', 'App n=0'),
      dom: u('done', '<button>0'),
      screen: u('done', 'shows 0'),
      layout: u('done', 'layout[n]'),
      effN: u('run', 'effect[n]'),
      effOnce: u('idle', 'effect[]'),
    },
    out: M.slice(0, 3),
  },
  {
    title: 'useEffect [] runs',
    caption: 'An empty dependency array means "after the first commit only". Every effect runs on mount, whatever its array says.',
    line: 20,
    phase: 'effects',
    units: {
      app: u('done', 'App n=0'),
      dom: u('done', '<button>0'),
      screen: u('done', 'shows 0'),
      layout: u('done', 'layout[n]'),
      effN: u('done', 'effect[n]'),
      effOnce: u('run', 'effect[]'),
    },
    out: M,
  },
  {
    title: 'Click: setN(1)',
    caption: 'The click queues an update on App. A new pass through the same pipeline begins.',
    line: 24,
    units: {
      app: u('dirty', 'App n=0'),
      dom: u('idle', '<button>0'),
      screen: u('idle', 'shows 0'),
      layout: u('idle', 'layout[n]'),
      effN: u('idle', 'effect[n]'),
      effOnce: u('idle', 'effect[]'),
    },
    out: M,
  },
  {
    title: 'Render with n = 1',
    caption: 'App runs again and returns new effect functions with new arrays. React compares each array with the last one: [n] went from [0] to [1], [] stays [].',
    line: 6,
    phase: 'render',
    units: {
      app: u('run', 'App n=1'),
      dom: u('idle', '<button>0'),
      screen: u('idle', 'shows 0'),
      layout: u('idle', 'layout[n]'),
      effN: u('idle', 'effect[n]'),
      effOnce: u('idle', 'effect[]'),
    },
    out: [...M, ...C.slice(0, 1)],
  },
  {
    title: 'Commit: text becomes 1',
    caption: 'React writes the new text into the existing button. The DOM says 1; the screen still shows 0.',
    line: 24,
    phase: 'commit',
    units: {
      app: u('done', 'App n=1'),
      dom: u('run', '<button>1'),
      screen: u('idle', 'shows 0'),
      layout: u('idle', 'layout[n]'),
      effN: u('idle', 'effect[n]'),
      effOnce: u('idle', 'effect[]'),
    },
    out: [...M, ...C.slice(0, 1)],
  },
  {
    title: 'Layout cleanup from render 0',
    caption:
      'Before the new layout effect runs, React calls the cleanup the previous one returned. That cleanup closed over n = 0, so it logs 0.',
    line: 11,
    phase: 'layout',
    units: {
      app: u('done', 'App n=1'),
      dom: u('done', '<button>1'),
      screen: u('idle', 'shows 0'),
      layout: u('run', 'cleanup 0'),
      effN: u('idle', 'effect[n]'),
      effOnce: u('idle', 'effect[]'),
    },
    out: [...M, ...C.slice(0, 2)],
  },
  {
    title: 'useLayoutEffect with n = 1',
    caption: 'Then the new layout effect runs and reads the updated DOM. Still no paint: the user has not seen 1 yet.',
    line: 10,
    phase: 'layout',
    units: {
      app: u('done', 'App n=1'),
      dom: u('done', '<button>1'),
      screen: u('idle', 'shows 0'),
      layout: u('run', 'layout[n]'),
      effN: u('idle', 'effect[n]'),
      effOnce: u('idle', 'effect[]'),
    },
    out: [...M, ...C.slice(0, 3)],
  },
  {
    title: 'Effect cleanup from render 0',
    caption:
      'A click is a discrete event, so React flushes this pass’s passive effects right away instead of waiting. First the old [n] cleanup, holding n = 0.',
    line: 16,
    phase: 'effects',
    units: {
      app: u('done', 'App n=1'),
      dom: u('done', '<button>1'),
      screen: u('idle', 'shows 0'),
      layout: u('done', 'layout[n]'),
      effN: u('run', 'cleanup 0'),
      effOnce: u('idle', 'effect[]'),
    },
    out: [...M, ...C.slice(0, 4)],
  },
  {
    title: 'effect [n] runs, [] is skipped',
    caption: 'The new [n] effect runs with n = 1. The [] effect’s array did not change, so React skips it and keeps no cleanup to call.',
    line: 15,
    phase: 'effects',
    units: {
      app: u('done', 'App n=1'),
      dom: u('done', '<button>1'),
      screen: u('idle', 'shows 0'),
      layout: u('done', 'layout[n]'),
      effN: u('run', 'effect[n]'),
      effOnce: u('skip', 'effect[]'),
    },
    out: [...M, ...C],
  },
  {
    title: 'Paint',
    caption:
      'Only now does the browser paint 1. Layout effects always run before paint; plain effects usually run after it, but here the click pulled them ahead.',
    line: 24,
    phase: 'paint',
    units: {
      app: u('done', 'App n=1'),
      dom: u('done', '<button>1'),
      screen: u('run', 'shows 1'),
      layout: u('done', 'layout[n]'),
      effN: u('done', 'effect[n]'),
      effOnce: u('skip', 'effect[]'),
    },
    out: [...M, ...C],
  },
]
