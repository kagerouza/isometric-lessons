/**
 * Quiz code and answers: language-neutral. Each was built and run with scripts/check-nuxt-lesson.mjs (real Nuxt 4.7),
 * three times with identical output. Answers are the printed lines joined with " · ".
 */
export const quizzes = [
  {
    code: `// PR: "Our own useFetch that adds the auth header."
// @file: app/composables/useFetch.ts
export const useFetch = (url: string) =>
  $fetch(url, { headers: { auth: 'sk_live_42' } })

// @file: server/api/me.ts
export default defineEventHandler((e) =>
  getHeader(e, 'auth') ?? 'no header')

// @file: app/pages/index.vue
<script setup lang="ts">
const { data } = await useFetch('/api/me')
</script>
<template><p>{{ data }}</p></template>

// @file: run.js
const html = await page('/')
console.log(html.match(/<p>(.*?)<\\/p>/)[1])`,
    answer: 'build · [NUXT_B6002] `useFetch` is already auto-imported by Nuxt as a built-in, and overriding it will likely cause issues. · no header',
  },
  {
    code: `// @file: app/components/form/Input.vue
<template><b>form/Input.vue</b></template>

// @file: app/components/FormInput.vue
<template><b>FormInput.vue</b></template>

// @file: app/pages/index.vue
<template><FormInput /></template>

// @file: run.js
const html = await page('/')
console.log(html.match(/<b>(.*?)<\\/b>/)[1])`,
    answer: 'build · [NUXT_B3011] Two component files resolving to the same name `FormInput`: · FormInput.vue',
  },
  {
    code: `// @file: app/components/base/BaseButton.vue
<template><button>ok</button></template>

// @file: app/pages/index.vue
<template>
  <p><BaseButton /></p>
  <p><BaseBaseButton /></p>
</template>

// @file: run.js
const html = await page('/')
for (const m of html.matchAll(/<p>(.*?)<\\/p>/g))
  console.log(m[1])`,
    answer: '<button>ok</button> · <!---->',
  },
]
