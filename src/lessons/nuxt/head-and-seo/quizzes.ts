/**
 * Quiz code and answers: language-neutral. Each was built and run with scripts/check-nuxt-lesson.mjs (real Nuxt 4.7),
 * three times with identical output. Answers are the printed lines joined with " · ".
 */
export const quizzes = [
  {
    code: `// PR: "Product title from the API, for SEO."
// @file: server/api/product.ts
export default defineEventHandler(() => ({
  name: 'Green tea',
}))

// @file: app/pages/index.vue
<script setup lang="ts">
const { data } = await useFetch('/api/product', {
  server: false,
})
useHead({ title: () => data.value?.name ?? 'Shop' })
</script>
<template><h1>{{ data?.name }}</h1></template>

// @file: run.js
const html = await page('/')
const title = html.match(/<title>(.*?)</)?.[1]
console.log(title)`,
    answer: 'Shop',
  },
  {
    code: `// @file: app/app.vue
<script setup lang="ts">
useHead({ title: 'Shop' })
</script>
<template><NuxtPage /></template>

// @file: app/pages/index.vue
<script setup lang="ts">
useHead({ title: 'Home' })
</script>
<template><h1>Home</h1></template>

// @file: run.js
const html = await page('/')
const titles = html.match(/<title>.*?<\\/title>/g)
console.log(titles.length, titles[0])`,
    answer: '1 <title>Home</title>',
  },
  {
    code: `// @file: app/components/Rating.vue
<script setup lang="ts">
useSeoMeta({ description: '4.8 stars' })
</script>
<template><b>★★★★★</b></template>

// @file: app/pages/index.vue
<script setup lang="ts">
useSeoMeta({ description: 'Loose leaf tea' })
</script>
<template><h1>Tea</h1><Rating /></template>

// @file: run.js
const html = await page('/')
const all = html.match(/name="description"[^>]*/g)
console.log(all.length, all[0])`,
    answer: '1 name="description" content="4.8 stars"',
  },
]
