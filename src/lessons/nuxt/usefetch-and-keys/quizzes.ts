/**
 * Quiz code and answers: language-neutral. Each was built and run with scripts/check-nuxt-lesson.mjs (real Nuxt 4.7),
 * three times with identical output. Answers are the printed lines joined with " · ".
 */
export const quizzes = [
  {
    code: `// PR: "Header shows how many products we have."
// @file: server/api/products.ts
export default defineEventHandler(() =>
  Array.from({ length: 300 }, (_, i) => ({
    id: i, name: \`item-\${i}\`, price: 100 + i,
  })))

// @file: app/pages/index.vue
<script setup lang="ts">
const { data } = await useFetch('/api/products')
</script>
<template>
  <p>{{ data?.length }} products</p>
</template>

// @file: run.js
const html = await page('/')
console.log(html.match(/<p>(.*?)<\\/p>/)[1])
const all = html.includes('item-299')
console.log('item-299 in page:', all)`,
    answer: '300 products · item-299 in page: true',
  },
  {
    code: `// @file: server/api/list.ts
export default defineEventHandler((event) => {
  const { page } = getQuery(event)
  console.log('api page', page)
  return [\`row \${page}\`]
})

// @file: app/pages/index.vue
<script setup lang="ts">
const page = ref(1)
const { data } = await useFetch('/api/list', {
  query: { page },
})
</script>
<template>
  <button @click="page++">next</button>
  <p>{{ data?.[0] }}</p>
</template>

// @file: run.js
const tab = await open('/')
await tab.click('button')
console.log(await tab.html('p'))`,
    answer: 'server · api page 1 · server · api page 2 · row 2',
  },
  {
    code: `// @file: server/api/news.ts
export default defineEventHandler(() => {
  console.log('api news')
  return 'Fresh news'
})

// @file: app/pages/index.vue
<script setup lang="ts">
const { data } = await useFetch('/api/news', {
  server: false,
})
</script>
<template><p>{{ data ?? 'loading' }}</p></template>

// @file: run.js
const html = await page('/')
console.log(html.match(/<p>(.*?)<\\/p>/)[1])
const tab = await open('/')
console.log(await tab.html('p'))`,
    answer: 'loading · server · api news · Fresh news',
  },
]
