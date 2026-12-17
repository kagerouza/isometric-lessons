import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Served on localhost:5300 and run in headless Edge over the DevTools protocol
 * (`node scripts/check-browser-lesson.mjs src/lessons/browser/react-profiler`). open(…, { react: true }) installs a
 * stand-in for React DevTools on window.__REACT_DEVTOOLS_GLOBAL_HOOK__; page.react.profile() records what React reports
 * to its onCommitFiberRoot during the callback and compares each rendered fiber with its previous version, as the
 * Profiler's "Why did this render?" does. Output copied verbatim; identical over three runs.
 */
export const code = `// @file: index.html
<!doctype html>
<div id="root"></div>
<script type="module" src="/app.jsx"></script>

// @file: app.jsx
import { useState, memo } from 'react'
import { createRoot } from 'react-dom/client'

const Count = ({ n }) => <b>{n}</b>
const Footer = () => <footer>© shop</footer>
function Logo() {
  return <h1>shop</h1>
}
function Ad({ onClose }) {
  return <p onClick={onClose}>Sale!</p>
}
const MemoLogo = memo(Logo)
const MemoAd = memo(Ad)
function App() {
  const [n, setN] = useState(0)
  return (
    <main>
      <MemoLogo />
      <button onClick={() => setN(n + 1)}>+</button>
      <Count n={n} />
      <MemoAd onClose={() => setN(0)} />
      <Footer />
    </main>
  )
}
const root = document.querySelector('#root')
createRoot(root).render(<App />)

// @file: run.js
const page = await open('/', { react: true })
const commits = await page.react.profile(
  () => page.click('button'))
console.log(commits.length, 'commit')
console.log(commits[0].join('\\n'))`

/** The line that contains `text` (1-based), so steps can't drift from the code. */
const at = (text: string) => code.split('\n').findIndex((l) => l.includes(text)) + 1

/**
 * A plate in the scene. focus: in play now · held: a component or row at rest · ok: skipped by memo, reused ·
 * cost: rendered for nothing · idle: not part of this commit.
 */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** Your code: the lines that matter in this step. */
  sent: Plate[]
  /** What the Profiler shows: one row per component that rendered. */
  panel: Plate[]
  /** The page: each part, re-rendered or reused. */
  live: Plate[]
}

const OUT = ['1 commit', 'App (hook 0 changed)', 'Count (props changed: n)', 'Ad (props changed: onClose)', 'Footer (parent rendered)']
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state'] = 'held', alert = false): Plate => ({ id, label, state, alert })
type S = Plate['state']
const page = (logo: S = 'held', count: S = 'held', ad: S = 'held', foot: S = 'held') => [
  p('l-logo', 'Logo', logo),
  p('l-count', 'Count', count),
  p('l-ad', 'Ad', ad),
  p('l-foot', 'Footer', foot),
]
const rows = (app: S, count: S, ad: S, foot: S, adAlert = false, footAlert = false) => [
  p('r-app', 'App · hook 0', app),
  p('r-count', 'Count · props n', count),
  p('r-ad', 'Ad · onClose', ad, adAlert),
  p('r-foot', 'Footer · parent', foot, footAlert),
]

export const steps: Step[] = [
  {
    title: 'One state, four children',
    caption: 'App holds a counter. Count shows it; Footer doesn’t use it. Logo and Ad are wrapped in memo, so React may skip them when their props are the same as last time.',
    line: at('function App()'),
    sent: [p('s-app', 'App: useState', 'focus'), p('s-memo', 'memo(Logo, Ad)', 'held')],
    panel: [],
    live: page(),
    out: [],
  },
  {
    title: 'Record one click',
    caption: 'Press record in the Profiler, click +, press stop. Meanwhile React reports each commit to the DevTools hook; page.react.profile() records the same reports around the click.',
    line: at('page.react.profile('),
    sent: [p('s-click', 'click +', 'focus'), p('s-set', 'setN(n + 1)', 'held')],
    panel: [p('d-rec', '● recording', 'focus')],
    live: page(),
    out: [],
  },
  {
    title: 'One commit',
    caption: 'One click, one state update, one commit: the bar chart at the top of the Profiler has a single bar. Several bars for one click usually means an effect set state after rendering.',
    line: at("commits.length, 'commit'"),
    sent: [p('s-set', 'setN(n + 1)', 'held')],
    panel: [p('d-c1', 'commit 1 of 1', 'focus')],
    live: page(),
    out: upTo(1),
  },
  {
    title: 'App: hook 0 changed',
    caption: 'Select a component and “Why did this render?” answers. App’s first hook, the useState, has a new value. This is where the update started; everything else follows from it.',
    line: at('const [n, setN] = useState(0)'),
    sent: [p('s-app', 'App: useState', 'focus')],
    panel: [p('r-app', 'App · hook 0', 'focus')],
    live: page(),
    out: upTo(2),
  },
  {
    title: 'Count: props changed',
    caption: 'Count got n = 1 instead of 0. That render was needed: the number on screen changed. A render with a changed prop is the Profiler saying “working as intended”.',
    line: at('<Count n={n} />'),
    sent: [p('s-count', '<Count n={n} />', 'focus')],
    panel: rows('held', 'focus', 'idle', 'idle').slice(0, 2),
    live: page('held', 'focus'),
    out: upTo(3),
  },
  {
    title: 'Logo: not in the list',
    caption: 'memo compared Logo’s props (none) with last time, found them equal and skipped it. The Profiler draws it grey: “did not render”. Nothing to fix.',
    line: at('<MemoLogo />'),
    sent: [p('s-logo', '<MemoLogo />', 'focus')],
    panel: rows('held', 'held', 'idle', 'idle').slice(0, 2),
    live: page('ok', 'held'),
    out: upTo(3),
  },
  {
    title: 'Ad: memo, defeated',
    caption: 'Ad is memoized too, but it rendered: props changed: onClose. The arrow () => setN(0) is a new function on every App render, and memo compares by reference.',
    line: at('<MemoAd onClose={() => setN(0)} />'),
    sent: [p('s-ad', 'onClose={() =>', 'focus')],
    panel: rows('held', 'held', 'cost', 'idle', true).slice(0, 3),
    live: page('ok', 'held', 'cost'),
    out: upTo(4),
  },
  {
    title: 'Footer: parent rendered',
    caption: 'Footer has no props and no state; it ran only because App did. Harmless here. When such a row is slow, memo(Footer) removes it; for Ad, useCallback the handler.',
    line: at('<Footer />'),
    sent: [p('s-foot', '<Footer />', 'focus')],
    panel: rows('held', 'held', 'cost', 'cost', false, true),
    live: page('ok', 'held', 'cost', 'cost'),
    out: OUT,
  },
]
