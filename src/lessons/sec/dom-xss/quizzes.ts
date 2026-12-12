/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-web.mjs (headless Edge for pages and
 * servers), three times with identical output; answers are the printed lines without their log · / server · /
 * browser · prefixes, joined with " · ".
 */
export const quizzes = [
  {
    code: `<p id="a"></p>
<p id="b"></p>
<script>
  a.innerHTML =
    '<script>console.log("script ran")<\\/script>'
  b.innerHTML =
    '<img src=x onerror="console.log(\`img ran\`)">'
  console.log('both inserted')
</script>`,
    answer: 'both inserted · img ran',
  },
  {
    code: `<p id="bio"></p>
<script>
  // "We strip script tags before rendering."
  const clean = (html) => html.replace(
    /<script[\\s\\S]*?<\\/script>/gi, '')

  const input = '<b>Hi!</b>' +
    '<script>console.log(1)<\\/script>' +
    '<img src=x onerror="console.log(\`ran\`)">'
  bio.innerHTML = clean(input)
  console.log('tags left:', bio.children.length)
</script>`,
    answer: 'tags left: 2 · ran',
  },
  {
    code: `<a id="back">Back</a>
<script>
  // The page was opened as /?next=javascript:…
  const next = new URLSearchParams(
    '?next=javascript:console.log(\`ran\`)')
    .get('next')

  const safe = (u) => ['http:', 'https:']
    .includes(new URL(u, location.href).protocol)

  back.href = next
  back.click()
  console.log('allowed?', safe(next))
</script>`,
    answer: 'allowed? false · ran',
  },
]
