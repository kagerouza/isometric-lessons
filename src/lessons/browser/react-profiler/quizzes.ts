/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-browser-lesson.mjs (headless Edge over the
 * DevTools protocol, React DevTools stand-in), three times with identical output. Answers are the printed lines joined
 * with " · ".
 */
export const quizzes = [
  {
    code: `// @file: index.html
<!doctype html>
<div id="root"></div>
<script type="module" src="/app.jsx"></script>

// @file: app.jsx
import { useState } from 'react'
import { createRoot } from 'react-dom/client'

const Badge = () => <i>new</i>
const Count = ({ n }) => <b>{n}</b>
function App() {
  const [n, setN] = useState(0)
  return (
    <main>
      <button onClick={() => setN(n + 1)}>+</button>
      <Count n={n} />
      {n > 0 && <Badge />}
    </main>
  )
}
const root = document.querySelector('#root')
createRoot(root).render(<App />)

// @file: run.js
const page = await open('/', { react: true })
const twoClicks = async () => {
  await page.click('button')
  await page.click('button')
}
const commits = await page.react.profile(twoClicks)
for (const c of commits) console.log(c.join(' · '))`,
    answer:
      'App (hook 0 changed) · Count (props changed: n) · Badge (mounted) · App (hook 0 changed) · Count (props changed: n) · Badge (parent rendered)',
  },
  {
    code: `// @file: index.html
<!doctype html>
<div id="root"></div>
<script type="module" src="/app.jsx"></script>

// @file: app.jsx
import { useState, useCallback, memo } from 'react'
import { createRoot } from 'react-dom/client'

const Count = ({ n }) => <b>{n}</b>
function Footer() {
  return <footer>© shop</footer>
}
function Ad({ onClose }) {
  return <p onClick={onClose}>Sale!</p>
}
const MemoFooter = memo(Footer)
const MemoAd = memo(Ad)
function App() {
  const [n, setN] = useState(0)
  const close = useCallback(() => setN(0), [])
  return (
    <main>
      <button onClick={() => setN(n + 1)}>+</button>
      <Count n={n} />
      <MemoAd onClose={close} />
      <MemoFooter />
    </main>
  )
}
const root = document.querySelector('#root')
createRoot(root).render(<App />)

// @file: run.js
const page = await open('/', { react: true })
const commits = await page.react.profile(
  () => page.click('button'))
console.log(commits[0].join('\\n'))`,
    answer: 'App (hook 0 changed) · Count (props changed: n)',
  },
  {
    code: `// @file: index.html
<!doctype html>
<div id="root"></div>
<script type="module" src="/app.jsx"></script>

// @file: app.jsx
import { useState, memo } from 'react'
import { createRoot } from 'react-dom/client'

function Footer({ links }) {
  return <footer>{links.join(' · ')}</footer>
}
// PR: "memo Footer so it stops re-rendering"
const MemoFooter = memo(Footer)
function App() {
  const [n, setN] = useState(0)
  return (
    <main>
      <button onClick={() => setN(n + 1)}>+</button>
      <MemoFooter links={['faq', 'terms']} />
    </main>
  )
}
const root = document.querySelector('#root')
createRoot(root).render(<App />)

// @file: run.js
const page = await open('/', { react: true })
const commits = await page.react.profile(
  () => page.click('button'))
console.log(commits[0].join('\\n'))`,
    answer: 'App (hook 0 changed) · Footer (props changed: links)',
  },
]
