/**
 * Quiz code and answers: language-neutral. Each was built and run with scripts/check-nuxt-lesson.mjs (real Nuxt 4.7),
 * three times with identical output. Answers are the printed lines joined with " · ".
 */
export const quizzes = [
  {
    code: `// PR: "Prerender /account, it's slow."
// @file: nuxt.config.ts
export default defineNuxtConfig({
  routeRules: { '/account': { prerender: true } },
})

// @file: app/pages/account.vue
<script setup lang="ts">
const user = useCookie('user')
</script>
<template>
  <p>Hi, {{ user ?? 'guest' }}</p>
</template>

// @file: run.js
const res = await http('/account', {
  headers: { cookie: 'user=ana' },
})
const html = await res.text()
console.log(html.match(/<p>(.*?)<\\/p>/)[1])`,
    answer: 'build · prerender /account · Hi, guest',
  },
  {
    code: `// @file: nuxt.config.ts
export default defineNuxtConfig({
  routeRules: { '/feed': { swr: 60 } },
})

// @file: app/pages/feed.vue
<script setup lang="ts">
console.log('render feed')
</script>
<template><p>feed</p></template>

// @file: run.js
for (let i = 0; i < 3; i++) await page('/feed')
console.log('3 requests done')`,
    answer: 'server · render feed · 3 requests done',
  },
  {
    code: `// @file: nuxt.config.ts
export default defineNuxtConfig({
  routeRules: { '/blog/**': { prerender: true } },
})

// @file: app/pages/blog/[slug].vue
<script setup lang="ts">
const slug = useRoute().params.slug
console.log('render', slug)
</script>
<template><p>{{ slug }}</p></template>

// @file: run.js
console.log((await http('/blog/hello')).status)`,
    answer: 'server · render hello · 200',
  },
]
