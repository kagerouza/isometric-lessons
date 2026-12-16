/**
 * Quiz code and answers: language-neutral. Each was built and run with scripts/check-nuxt-lesson.mjs (real Nuxt 4.7),
 * three times with identical output. Answers are the printed lines joined with " · ".
 */
export const quizzes = [
  {
    code: `// PR: "Add our own 404 page."
// @file: app/pages/index.vue
<template><h1>Home</h1></template>

// @file: app/pages/404.vue
<template><h1>Lost? Try the home page.</h1></template>

// @file: run.js
const res = await http('/pricing')
const html = await res.text()
console.log(res.status, html.includes('Lost?'))`,
    answer: '404 false',
  },
  {
    code: `// @file: app/pages/posts/[id].vue
<template><p>post {{ $route.params.id }}</p></template>

// @file: app/pages/posts/new.vue
<template><p>new post form</p></template>

// @file: run.js
for (const path of ['/posts/new', '/posts/12']) {
  const html = await page(path)
  console.log(html.match(/<p>(.*?)<\\/p>/)[1])
}`,
    answer: 'new post form · post 12',
  },
  {
    code: `// @file: app/pages/users.vue
<template><h1>All users</h1></template>

// @file: app/pages/users/[id].vue
<template><b>user {{ $route.params.id }}</b></template>

// @file: run.js
const html = await page('/users/7')
console.log(html.includes('All users'), html.includes('user 7'))`,
    answer: 'true false',
  },
]
