/**
 * Quiz code and answers: language-neutral. Each was built and run with scripts/check-nuxt-lesson.mjs (real Nuxt 4.7),
 * three times with identical output. Answers are the printed lines joined with " · ".
 */
export const quizzes = [
  {
    code: `// PR: "useUser: read the cookie once, then cache."
// @file: app/composables/useUser.ts
const user = ref('')
export const useUser = () => {
  if (!user.value)
    user.value = useCookie('user').value ?? 'guest'
  return user
}

// @file: app/pages/index.vue
<script setup lang="ts">
const user = useUser()
</script>
<template><p>{{ user }}</p></template>

// @file: run.js
for (const name of ['ana', 'ben']) {
  const res = await http('/', {
    headers: { cookie: \`user=\${name}\` },
  })
  const html = await res.text()
  console.log(html.match(/<p>(.*?)</)[1])
}`,
    answer: 'ana · ana',
  },
  {
    code: `// @file: app/components/A.vue
<script setup lang="ts">
const n = useState('count', () => 0)
</script>
<template><b>A {{ n }}</b></template>

// @file: app/components/B.vue
<script setup lang="ts">
const n = useState('count', () => 5)
</script>
<template><b>B {{ n }}</b></template>

// @file: app/pages/index.vue
<template><A /><B /></template>

// @file: run.js
const html = await page('/')
console.log(html.match(/<b>.*?<\\/b>/g).join(' '))`,
    answer: '<b>A 0</b> <b>B 0</b>',
  },
  {
    code: `// @file: app/pages/index.vue
<script setup lang="ts">
const stock = useState('stock', () =>
  new Map([['tea', 3]]))
onMounted(() => console.log(
  stock.value instanceof Map,
  stock.value.get('tea')))
</script>
<template><p>ok</p></template>

// @file: run.js
await open('/')`,
    answer: 'browser · true 3',
  },
]
