/**
 * Quiz code and answers: language-neutral. Each was built and run with scripts/check-nuxt-lesson.mjs (real Nuxt 4.7),
 * three times with identical output. Answers are the printed lines joined with " · ".
 */
export const quizzes = [
  {
    code: `// PR: "Read the user once, not on every page."
// @file: app/plugins/user.ts
let user: string | undefined
export default defineNuxtPlugin(() => {
  user ??= useCookie('user').value
  return { provide: { user } }
})

// @file: app/pages/index.vue
<template><p>Hi {{ $user }}</p></template>

// @file: run.js
for (const who of ['ana', 'ben']) {
  const res = await http('/', {
    headers: { cookie: \`user=\${who}\` },
  })
  const html = await res.text()
  const name = html.match(/<p>(.*?)<\\/p>/)[1]
  console.log(who, 'sees', name)
}`,
    answer: 'ana sees Hi ana · ben sees Hi ana',
  },
  {
    code: `// @file: app/plugins/2.auth.ts
export default defineNuxtPlugin(() => {
  console.log('auth')
})

// @file: app/plugins/10.api.ts
export default defineNuxtPlugin(() => {
  console.log('api')
})

// @file: app/plugins/1.config.ts
export default defineNuxtPlugin(() => {
  console.log('config')
})

// @file: app/pages/index.vue
<template><h1>Home</h1></template>

// @file: run.js
await page('/')`,
    answer: 'server · config · server · api · server · auth',
  },
  {
    code: `// @file: app/plugins/db.server.ts
export default defineNuxtPlugin(() => ({
  provide: { region: 'eu-1' },
}))

// @file: app/pages/index.vue
<script setup lang="ts">
const { $region } = useNuxtApp()
console.log('region:', $region)
</script>
<template><h1>Home</h1></template>

// @file: run.js
await open('/')`,
    answer: 'server · region: eu-1 · browser · region: undefined',
  },
]
