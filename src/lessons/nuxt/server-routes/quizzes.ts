/**
 * Quiz code and answers: language-neutral. Each was built and run with scripts/check-nuxt-lesson.mjs (real Nuxt 4.7),
 * three times with identical output. Answers are the printed lines joined with " · ".
 */
export const quizzes = [
  {
    code: `// PR: "Profile page. It only shows the name."
// @file: server/api/me.get.ts
export default defineEventHandler(() => ({
  name: 'Ana',
  email: 'ana@example.com',
  passwordHash: 'pbkdf2$hunter2',
}))

// @file: app/pages/index.vue
<script setup lang="ts">
const { data: me } = await useFetch('/api/me')
</script>
<template><p>Hi, {{ me?.name }}</p></template>

// @file: run.js
const html = await page('/')
console.log(html.match(/<p>(.*?)<\\/p>/)[1])
const leaked = html.includes('hunter2')
console.log('hash in page:', leaked)`,
    answer: 'Hi, Ana · hash in page: true',
  },
  {
    code: `// @file: server/api/ping.get.ts
export default defineEventHandler(() => 'pong')

// @file: app/pages/index.vue
<template><p>home</p></template>

// @file: run.js
for (const method of ['GET', 'POST']) {
  const res = await http('/api/ping', { method })
  console.log(method, res.status)
}`,
    answer: 'GET 200 · POST 404',
  },
  {
    code: `// @file: server/api/search.ts
export default defineEventHandler((event) => {
  const { q } = getQuery(event)
  const type = Array.isArray(q) ? 'array' : typeof q
  return { q, type }
})

// @file: run.js
for (const qs of ['?q=tea', '?q=tea&q=jam', '']) {
  const res = await http('/api/search' + qs)
  console.log(JSON.stringify(await res.json()))
}`,
    answer: '{"q":"tea","type":"string"} · {"q":["tea","jam"],"type":"array"} · {"type":"undefined"}',
  },
]
