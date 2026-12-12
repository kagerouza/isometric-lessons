/**
 * Quiz code and answers: language-neutral. Each was built with Next.js 16.5.1 (`next build`,
 * `next start`) on a fresh build, driven with playwright-core (headless Edge) or curl. Placeholders:
 * <action-id> is the build's action hash; the port is shown as 3000.
 */
export const quizzes = [
  {
    code: `// app/actions.ts: revalidatePath removed
'use server'
import { todos } from './db'

export async function addTodo(form: FormData) {
  const text = String(form.get('text') ?? '').trim()
  if (!text) return
  todos.push(text)
  console.log('addTodo:', text)
}

// app/page.tsx is the lesson's page (○ static).
// Submit "walk dog" with JavaScript on, then
// reload. What does the list show each time?`,
    answer: 'Both times: buy milk only. The server logs addTodo: walk dog and no render.',
  },
  {
    code: `# <action-id> copied from the page's HTML
curl -X POST http://localhost:3000/ \\
  -H 'Origin: https://evil.example' \\
  -F '$ACTION_ID_<action-id>=' -F 'text=spam'

curl -X POST http://localhost:3000/ \\
  -F '$ACTION_ID_<action-id>=' -F 'text=spam'`,
    answer:
      'First: 500, server · `x-forwarded-host` header with value `localhost:3000` does not match `origin` header with value `evil.example` from a forwarded Server Actions request. Aborting the action. Second: 200 text/html, server · addTodo: spam',
  },
  {
    code: `// The lesson's app, fresh build. Type three
// spaces and press Add, first with JavaScript
// on, then in a browser with JavaScript off.
// Which server log lines appear, and what
// comes back each time?`,
    answer:
      'JS on: no log line; 200 text/x-component whose body is only the action result, 1:"$undefined". JS off: server · render /: 1 todos; 200 text/html.',
  },
]
