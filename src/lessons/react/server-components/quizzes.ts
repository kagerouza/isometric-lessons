/**
 * Quiz code and answers: language-neutral. Server Components cannot run in scripts/run-react.mjs,
 * so these are conceptual questions whose answers follow from the documented RSC rules
 * (react.dev: "use client", serializable props, passing Server Components as children).
 */
export const quizzes = [
  {
    code: `// Page.jsx (Server Component)
import { Chart } from './Chart'; // 'use client'

export default async function Page() {
  const rows = await db.sales(); // plain objects
  return (
    <Chart
      rows={rows}                       // A
      title="Sales"                     // B
      since={new Date('2024-01-01')}    // C
      format={(n) => n.toFixed(2)}      // D
    />
  );
}
// Which prop cannot cross into the client?`,
    answer: 'D: a plain function is not serializable (A, B and C are fine)',
  },
  {
    code: `// Tabs.jsx
'use client';
import { useState } from 'react';
import Stats from './Stats'; // async, reads the db

export function Tabs() {
  const [tab, setTab] = useState(0);
  return (
    <div onClick={() => setTab(tab + 1)}>
      <Stats />
    </div>
  );
}
// Where does Stats run?`,
    answer: 'In the browser, as client code: it cannot read the db',
  },
  {
    code: `// Page.jsx (Server Component)
import { Tabs } from './Tabs'; // 'use client'
import Stats from './Stats';   // async, reads the db

export default function Page() {
  return (
    <Tabs>
      <Stats />
    </Tabs>
  );
}
// Tabs renders {children}. Where does Stats run,
// and does a tab click run it again?`,
    answer: 'On the server, once per request · no: a click re-renders Tabs only',
  },
]
