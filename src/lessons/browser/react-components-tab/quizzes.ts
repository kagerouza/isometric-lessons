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
import { createRoot } from 'react-dom/client'

function Row({ name }) {
  return <li>{name}</li>
}
function List() {
  return (
    <ul>
      {['tea', 'milk'].map((n) => (
        <Row key={n} name={n} />
      ))}
    </ul>
  )
}
const root = document.querySelector('#root')
createRoot(root).render(<main><List /></main>)

// @file: run.js
const page = await open('/', { react: true })
const tree = await page.react.tree()
console.log(tree.join('\\n'))`,
    answer: 'List · Row key="tea" · Row key="milk"',
  },
  {
    code: `// @file: index.html
<!doctype html>
<div id="root"></div>
<script type="module" src="/app.jsx"></script>

// @file: app.jsx
import { createRoot } from 'react-dom/client'

const Avatar = () => <img alt="me" />
const Panel = ({ children }) =>
  <aside>{children}</aside>
function Header() {
  return <Panel><Avatar /></Panel>
}
const App = () => <Header />
const root = document.querySelector('#root')
createRoot(root).render(<App />)

// @file: run.js
const page = await open('/', { react: true })
const a = await page.react.inspect('Avatar')
console.log('owners:', a.owners.join(' → '))
console.log('parent:', a.parent)`,
    answer: 'owners: Header → App · parent: Panel',
  },
  {
    code: `// @file: index.html
<!doctype html>
<div id="root"></div>
<script type="module" src="/app.jsx"></script>

// @file: app.jsx
import { memo } from 'react'
import { createRoot } from 'react-dom/client'

// PR: "memo the rows for speed"
const Row = memo(({ name }) => <li>{name}</li>)

function List() {
  return (
    <ul>
      <Row name="tea" />
      <Row name="milk" />
    </ul>
  )
}
const root = document.querySelector('#root')
createRoot(root).render(<List />)

// @file: run.js
const page = await open('/', { react: true })
const tree = await page.react.tree()
console.log(tree.join('\\n'))`,
    answer: 'List · Anonymous · Anonymous',
  },
]
