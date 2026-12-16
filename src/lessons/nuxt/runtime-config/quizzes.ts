/**
 * Quiz code and answers: language-neutral. Each was built and run with scripts/check-nuxt-lesson.mjs (real Nuxt 4.7),
 * three times with identical output. Answers are the printed lines joined with " · ".
 */
export const quizzes = [
  {
    code: `// PR: "Expose the pay key so checkout can use it."
// @env: NUXT_PUBLIC_PAY_KEY=sk_live_42
// @file: nuxt.config.ts
export default defineNuxtConfig({
  runtimeConfig: {
    public: { payKey: '' },
  },
})

// @file: app/pages/checkout.vue
<script setup lang="ts">
const { payKey } = useRuntimeConfig().public
const ready = computed(() => payKey !== '')
</script>
<template><p>ready: {{ ready }}</p></template>

// @file: run.js
const html = await page('/checkout')
console.log(html.match(/<p>(.*?)<\\/p>/)[1])
console.log('in HTML:', html.includes('sk_live_42'))`,
    answer: 'ready: true · in HTML: true',
  },
  {
    code: `// @env: API_SECRET=sk_live_42
// @env: NUXT_APISECRET=sk_live_43
// @file: nuxt.config.ts
export default defineNuxtConfig({
  runtimeConfig: { apiSecret: 'none' },
})

// @file: server/api/key.ts
export default defineEventHandler(
  () => useRuntimeConfig().apiSecret)

// @file: run.js
console.log(await page('/api/key'))`,
    answer: 'none',
  },
  {
    code: `// @env: NUXT_STRIPE_SECRET_KEY=sk_live_42
// @env: NUXT_DEBUG=true
// @file: nuxt.config.ts
export default defineNuxtConfig({
  runtimeConfig: {
    stripe: { secretKey: '' },
  },
})

// @file: server/api/cfg.ts
export default defineEventHandler(() => {
  const c = useRuntimeConfig()
  console.log(c.stripe.secretKey, c.debug)
  return 'ok'
})

// @file: run.js
await http('/api/cfg')`,
    answer: 'server · sk_live_42 undefined',
  },
]
