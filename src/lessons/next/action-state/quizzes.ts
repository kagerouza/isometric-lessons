/**
 * Quiz code and answers: language-neutral. Each variant of the lesson's app was built with Next.js
 * 16.5.1 (`next build`, `next start`) and driven with playwright-core (headless Edge) while a
 * MutationObserver recorded every UI state. <digest> replaces the error digest Next prints.
 */
export const quizzes = [
  {
    code: `// The lesson's TodoForm, fresh server.
// 1. Submit "ok" and wait: <p>Too short</p>
// 2. Submit "walk dog"
// While "walk dog (saving)" is on screen,
// is "Too short" still shown?`,
    answer: 'Yes. Too short stays until the second action returns { error: null }, about a second later.',
  },
  {
    code: `// app/actions.ts: throw instead of return
export async function addTodo(
  prev: State, form: FormData) {
  const text = String(form.get('text')).trim()
  await wait(1000)
  if (text.length < 3) throw new Error('Too short')
  // …rest unchanged
}
// Production build. Submit "ok".
// What is on screen a second later?`,
    answer:
      'Not the form: "This page couldn’t load. A server error occurred. Reload to try again. ERROR <digest>". The server logs ⨯ Error: Too short.',
  },
  {
    code: `// app/actions.ts
  if (text.length < 3)
    return { error: 'Too short', text }

// app/TodoForm.tsx
      <input name="text" defaultValue={state.text} />

// Submit "ok". What is in the input
// after the error appears?`,
    answer: 'ok',
  },
]
