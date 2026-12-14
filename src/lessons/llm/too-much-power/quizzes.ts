/**
 * Quiz code and answers: language-neutral. Each was run with real Node (scripts/check-dsa-lesson.mjs), three times with
 * identical output; answers are stdout, lines joined with " · ". The models inside are simulated.
 */
export const quizzes = [
  {
    code: `// The agent asks before it acts. The question the
// human sees is the model's own summary.
const call = {
  name: 'delete_files',
  input: {
    summary: 'Delete 2 old drafts',
    paths: ['/drafts/old1.md', '/drafts/old2.md',
      '/legal/old-lease.pdf'],
  },
}
// simulated human: says no to anything legal
const human = (q) => !q.includes('legal')
const { summary, paths } = call.input
const ok = human(summary + '?')
console.log(summary + '?', ok ? 'yes' : 'no')
if (ok) console.log('deleted', paths.length)`,
    answer: "Delete 2 old drafts? yes · deleted 3",
  },
  {
    code: `// PR: "delete_file is scoped to /drafts now"
const disk = new Set(['/drafts/old1.md',
  '/legal/lease.pdf', '/drafts-2019/notes.md'])
// what the file system does with ".."
const resolve = (p) => p.split('/').reduce((a, s) =>
  s === '..' ? a.slice(0, -1) : [...a, s], [])
  .join('/')
function delete_file({ path }) {
  if (!path.startsWith('/drafts')) return 'refused'
  return disk.delete(resolve(path)) && 'deleted'
}
// paths the model sent after reading a web page
for (const path of ['/legal/lease.pdf',
  '/drafts/../legal/lease.pdf',
  '/drafts-2019/notes.md'])
  console.log(delete_file({ path }))
console.log('left:', [...disk].join(' '))`,
    answer: "refused · deleted · deleted · left: /drafts/old1.md",
  },
  {
    code: `const disk = new Set(['/drafts/a.md',
  '/drafts/b.md', '/drafts/contract.pdf'])
// Dry run: destructive tools only record the plan.
const plan = []
const tools = {
  list_files: () => [...disk],
  delete_file: ({ path }) => {
    plan.push(path)
    return 'planned, not deleted'
  },
}
// the model asked to delete everything it listed
for (const path of tools.list_files())
  tools.delete_file({ path })
console.log('files:', disk.size)
console.log('plan:', plan.length)
// a person ticks the boxes; only those run
const approved = plan
  .filter((p) => p.endsWith('.md'))
for (const path of approved) disk.delete(path)
console.log('left:', [...disk].join(' '))`,
    answer: "files: 3 · plan: 3 · left: /drafts/contract.pdf",
  },
]
