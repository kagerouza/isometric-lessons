/**
 * Quiz code and answers: language-neutral. Each quiz is the lesson's app with the change shown,
 * built and served with Next.js 16.5.1 and driven with playwright-core (headless Edge).
 */
export const quizzes = [
  {
    code: `// app/page.tsx (the rest of the app unchanged)
export default function Feed() {
  return <a href="/photo/1">Photo 1</a>
}

// open /, click "Photo 1".
// What is on screen?`,
    answer: 'The full page: <h1>Full page: photo 1, no dialog, no feed',
  },
  {
    code: `// app/photo/[id]/page.tsx
export default async function Photo(
  p: PageProps<'/photo/[id]'>,
) {
  const { id } = await p.params
  return (
    <>
      <h1>Full page: photo {id}</h1>
      <Link href="/photo/2">Photo 2</Link>
    </>
  )
}

// load /photo/1 directly, then click "Photo 2".`,
    answer: 'URL /photo/2 · <h1>Full page: photo 1 · <dialog>Modal: photo 2',
  },
  {
    code: `// the lesson's app, minus one file:
// app/@modal/default.tsx   (deleted)

// $ next build`,
    answer: 'The build fails: "Parallel route slots cannot render the same URLs" for / and /photo/[id]',
  },
]
