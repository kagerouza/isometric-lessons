/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-vue-lesson.mjs (real Vue 3.5), three times
 * with identical output. Quizzes leave out the `import … from 'vue'` line; the checker adds it. Answers are the printed
 * lines joined with " · ".
 */
export const quizzes = [
  {
    code: `// PR: "Perf: the counter label never needs
// to re-render, mark it v-once."
const count = ref(0)
createApp({
  template: \`
    <p v-once>Clicked {{ count }} times</p>
    <button @click="count++">+1</button>\`,
  setup: () => ({ count }),
}).mount('#app')

await click('button')
await click('button')
console.log(html('p'), '· count', count.value)`,
    answer: 'Clicked 0 times · count 2',
  },
  {
    code: `import { compileTemplate } from 'vue/compiler-sfc'

const { code } = compileTemplate({
  source: \`<a :href="url" class="btn">{{ t }}</a>\`,
  filename: 'A.vue', id: 'a',
})
console.log(code.match(/\\/\\* [A-Z, ]+ \\*\\//g))
console.log(code.match(/\\[".*"\\]/)[0])`,
    answer: `[ '/* TEXT, PROPS */' ] · ["href"]`,
  },
  {
    code: `const n = ref(1)
createApp({
  template: '<p>{{ n }}</p><b>static</b>',
  setup: () => ({ n }),
}).mount('#app')

document.querySelector('p').textContent = 'x'
document.querySelector('b').textContent = 'y'
n.value = 1
await tick()
console.log(html())
n.value = 2
await tick()
console.log(html())`,
    answer: '<p>x</p><b>y</b> · <p>2</p><b>y</b>',
  },
]
