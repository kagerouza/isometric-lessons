/**
 * Quiz code and answers: language-neutral. Each was built and run with scripts/check-nuxt-lesson.mjs (real Nuxt 4.7),
 * three times with identical output. Answers are the printed lines joined with " · ".
 */
export const quizzes = [
  {
    code: `// PR: "Protect every page: make auth global."
// @file: app/middleware/auth.global.ts
let runs = 0 // a cap so this demo can't hang
export default defineNuxtRouteMiddleware((to) => {
  console.log('auth', to.path)
  if (++runs > 4) return abortNavigation()
  if (!useCookie('user').value) {
    return navigateTo('/login')
  }
})

// @file: app/pages/index.vue
<template><p>home</p></template>

// @file: app/pages/login.vue
<template><p>login</p></template>

// @file: run.js
const r = await http('/')
console.log(r.status, r.headers.get('location'))`,
    answer: 'server · auth / · server · auth /login · server · auth /login · server · auth /login · server · auth /login · 302 /login',
  },
  {
    code: `// @file: app/middleware/admin.ts
export default defineNuxtRouteMiddleware(() => {
  if (useCookie('role').value !== 'admin') {
    return abortNavigation(createError({
      statusCode: 403,
      statusMessage: 'Admins only',
    }))
  }
})

// @file: app/pages/admin.vue
<script setup lang="ts">
definePageMeta({ middleware: 'admin' })
console.log('admin page setup')
</script>
<template><p>admin</p></template>

// @file: run.js
const r = await http('/admin', {
  headers: { cookie: 'role=user' } })
console.log(r.status)`,
    answer: '403',
  },
  {
    code: `// @file: server/middleware/count.ts
let n = 0
export default defineEventHandler((e) => {
  n++
  console.log(n, e.path)
})

// @file: server/api/menu.ts
export default defineEventHandler(() => ['tea'])

// @file: app/pages/index.vue
<script setup lang="ts">
const { data } = await useFetch('/api/menu')
</script>
<template><p>{{ data?.[0] }}</p></template>

// @file: run.js
const html = await page('/')
console.log(html.match(/<p>(.*?)<\\/p>/)[1])`,
    answer: 'server · 1 / · server · 2 /api/menu · tea',
  },
]
