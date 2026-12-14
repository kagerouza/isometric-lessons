/**
 * Quiz code and answers: language-neutral. Each was run with real Node (scripts/check-dsa-lesson.mjs), three times with
 * identical output; answers are stdout, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `// fake model: it answers from what it is sent.
function model(messages) {
  const all = messages.map((m) => m.content)
    .join(' ')
  const name = all.match(/I am (\\w+)/)
  if (!all.endsWith('?')) return 'Noted.'
  return name ? 'You are ' + name[1] : 'No idea.'
}
const user = (content) => ({ role: 'user', content })

console.log(model([user('I am Leyla.')]))
console.log(model([user('Who am I?')]))
console.log(model([
  user('I am Leyla.'),
  { role: 'assistant', content: 'Noted.' },
  user('Who am I?'),
]))`,
    answer: "Noted. · No idea. · You are Leyla",
  },
  {
    code: `// PR: "Long chats were slow and expensive.
// Only send the last 4 messages."
// fake model: replies in Azerbaijani if told to.
const model = (messages) => messages
  .some((m) => m.content.includes('Azerbaijani'))
  ? 'Salam!' : 'Hello!'

const history = [{ role: 'user',
  content: 'Always answer in Azerbaijani.' }]
for (const text of ['Hi', 'Thanks', 'Bye']) {
  history.push({ role: 'user', content: text })
  const reply = model(history.slice(-4))
  history.push({ role: 'assistant',
    content: reply })
  console.log(text, '→', reply)
}`,
    answer: "Hi → Salam! · Thanks → Salam! · Bye → Hello!",
  },
  {
    code: `// Every turn: the user writes 50 tokens, the
// model replies with 50, and each call resends
// the whole history.
let history = 0
let paid = 0
for (let turn = 1; turn <= 10; turn++) {
  history += 50 // the new user message
  paid += history // this call's input
  history += 50 // the reply joins the history
  if (turn % 5 === 0)
    console.log(turn, history, paid)
}`,
    answer: "5 500 1250 · 10 1000 5000",
  },
]
