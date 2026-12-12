/**
 * Quiz code and answers: language-neutral. Each sample is a small app with a plain root layout, built with
 * `next build` (Next.js 16.5.1) and, where it built, served with `next start` and loaded in headless Edge.
 * Bundle checks are `grep -rl "<string>" .next/static`. Output copied verbatim; the digest varies per build.
 */
export const quizzes = [
  {
    code: `// app/page.tsx
export default function Page() {
  return (
    <Toggle label="Details" format={(n) => n + ' left'}>
      <Stock />
    </Toggle>
  )
}

// app/toggle.tsx
'use client'
export function Toggle({ label, format, children }) {
  const [open, setOpen] = useState(false)
  return (
    <div>
      <button onClick={() => setOpen(!open)}>
        {format(label)}
      </button>
      {open && children}
    </div>
  )
}

// next build: what happens?`,
    answer:
      'Build fails: Error: Functions cannot be passed directly to Client Components unless you explicitly expose it by marking it with "use server". Or maybe you meant to call this function rather than return it. {label: "Details", format: function format, children: ...}',
    explanation:
      'Any function prop fails, not only on* handlers; this one just gets the general message. Call the function on the server and pass its result, or move format into toggle.tsx.',
  },
  {
    code: `// app/page.tsx
import { Badge } from './badge'
import { rate } from './tax'
export default function Page() {
  return <Badge since={new Date(0)} rate={rate} />
}

// app/tax.ts   (no directive)
export const rate = 0.2
console.log('tax.ts loaded')

// app/shout.ts (no directive)
export const shout = (s: string) => s.toUpperCase()
console.log('shout.ts loaded')

// app/badge.tsx
'use client'
import { shout } from './shout'
export function Badge({ since, rate }) {
  console.log(since instanceof Date, typeof rate)
  return <b>{shout('new')}</b>
}

// Which log strings are in .next/static?`,
    answer: '"shout.ts loaded" and the Badge log are; "tax.ts loaded" is not',
    explanation:
      'shout.ts has no directive, but a client module imports it, so it is client code too: \'use client\' marks an entry, and everything reachable from there is bundled. tax.ts is only imported by the server page; only its value, 0.2, crosses.',
  },
  {
    code: `// same app as the previous question
// Open / in the browser.
// What does the browser console show?`,
    answer: 'shout.ts loaded · true number',
    explanation:
      'The payload can carry more than JSON: a Date arrives as a real Date, so instanceof Date is true, and the number stays a number. shout.ts runs once when the browser loads its chunk.',
  },
]
