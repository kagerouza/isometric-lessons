/**
 * Quiz code and answers: language-neutral. Each was built and run with scripts/check-nuxt-lesson.mjs (real Nuxt 4.7),
 * three times with identical output. Answers are the printed lines joined with " · ".
 */
export const quizzes = [
  {
    code: `// PR: "Show the real reason so support can debug."
// @file: server/api/report.ts
const query = async () => {
  throw new Error('login failed: app/hunter2')
}
export default defineEventHandler(async () => {
  try {
    return await query()
  } catch (e) {
    throw createError({
      statusCode: 500,
      statusMessage: (e as Error).message,
    })
  }
})

// @file: run.js
const r = await http('/api/report')
console.log(r.status, (await r.json()).message)`,
    answer: '500 login failed: app/hunter2',
  },
  {
    code: `// @file: server/api/signup.ts
export default defineEventHandler(() => {
  throw createError({
    statusCode: 409, statusMessage: 'Name taken' })
})

// @file: app/pages/index.vue
<script setup lang="ts">
const { error } = await useFetch('/api/signup')
</script>
<template>
  <p>{{ error?.statusCode }}
    {{ error?.statusMessage }}</p>
</template>

// @file: run.js
const r = await http('/')
const p = (await r.text()).match(/<p>(.*?)<\\/p>/)[1]
console.log(r.status, p)`,
    answer: '200 409 Name taken',
  },
  {
    code: `// @file: app/pages/index.vue
<template>
  <NuxtLink to="/shop/9">shop</NuxtLink>
</template>

// @file: app/pages/shop/[id].vue
<script setup lang="ts">
const id = useRoute().params.id
console.log('shop setup', id)
if (id !== '1') throw createError({
  statusCode: 404, statusMessage: 'No shop' })
</script>
<template><p>shop {{ id }}</p></template>

// @file: app/error.vue
<script setup lang="ts">
defineProps(['error'])
</script>
<template><h1>{{ error.statusCode }}</h1></template>

// @file: run.js
const tab = await open('/')
await tab.click('a')
const shown = await tab.text('#__nuxt')
console.log(await tab.url(), shown)`,
    answer: 'browser · shop setup 9 · browser · error · Error: No shop · /shop/9',
  },
]
