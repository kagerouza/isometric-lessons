/**
 * Quiz code and answers: language-neutral. Each was built and run with scripts/check-nuxt-lesson.mjs (real Nuxt 4.7),
 * three times with identical output. Answers are the printed lines joined with " · ".
 */
export const quizzes = [
  {
    code: `// PR: "Prod calls localhost. Read API_URL instead."
// Deploy starts the server with API_URL set:
// @env: API_URL=https://api.shop.test
// @file: nuxt.config.ts
export default defineNuxtConfig({
  runtimeConfig: {
    public: {
      apiUrl: process.env.API_URL
        ?? 'http://localhost:3000',
    },
  },
})

// @file: app/pages/index.vue
<script setup lang="ts">
const { apiUrl } = useRuntimeConfig().public
</script>
<template><p>{{ apiUrl }}</p></template>

// @file: run.js
const html = await page('/')
console.log(html.match(/<p>(.*?)<\\/p>/)[1])`,
    answer: 'http://localhost:3000',
  },
  {
    code: `// @file: nuxt.config.ts
export default defineNuxtConfig({
  routeRules: { '/': { prerender: true } },
})

// @file: app/pages/index.vue
<script setup lang="ts">
const user = useCookie('user')
console.log('render for', user.value)
</script>
<template><p>Hi {{ user ?? 'guest' }}</p></template>

// @file: run.js
const res = await http('/', {
  headers: { cookie: 'user=ana' },
})
const html = await res.text()
console.log(html.match(/<p>(.*?)<\\/p>/)[1])`,
    answer: 'build · prerender / · Hi guest',
  },
  {
    code: `// @env: NUXT_API_BASE=https://api.shop.test
// @env: TOKEN=hunter2
// @file: nuxt.config.ts
export default defineNuxtConfig({
  runtimeConfig: {
    apiBase: 'http://localhost:3000',
    token: 'none',
  },
})

// @file: server/api/config.ts
export default defineEventHandler(() => {
  const { apiBase, token } = useRuntimeConfig()
  return \`\${apiBase} · \${token}\`
})

// @file: run.js
const res = await http('/api/config')
console.log(await res.text())`,
    answer: 'https://api.shop.test · none',
  },
]
