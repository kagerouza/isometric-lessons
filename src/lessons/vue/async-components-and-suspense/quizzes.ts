/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-vue-lesson.mjs (real Vue 3.5 and Pinia), three times
 * with identical output. Quizzes leave out the `import … from 'vue'` line; the checker adds it. Answers are the printed
 * lines joined with " · ".
 */
export const quizzes = [
  {
    code: `// PR: "Profile loads its user in setup;
// Suspense shows a spinner meanwhile."
const Profile = {
  async setup() {
    const res = await Promise.reject(Error('503'))
    return () => h('p', res.name)
  },
}

createApp({
  components: { Profile },
  template: \`<Suspense><Profile/>
    <template #fallback>spinner</template>
  </Suspense>\`,
}).mount('#app')

await new Promise((r) => setTimeout(r, 10))
console.log(html())`,
    answer: 'warn · [Vue warn]: Unhandled error during execution of setup function · error · 503 · <!---->',
  },
  {
    code: `let calls = 0
const MapView = defineAsyncComponent(async () => {
  calls++
  return { render: () => h('i', 'map') }
})

createApp({
  components: { MapView },
  template: '<MapView/><MapView/><MapView/>',
}).mount('#app')

console.log(html())
await new Promise((r) => setTimeout(r, 10))
console.log(html(), 'calls:', calls)`,
    answer: '<!----><!----><!----> · <i>map</i><i>map</i><i>map</i> calls: 1',
  },
  {
    code: `const Feed = {
  async setup() {
    await Promise.resolve()
    throw new Error('feed down')
  },
}

createApp({
  components: { Feed },
  setup() {
    const err = ref('')
    onErrorCaptured((e) => {
      err.value = e.message
      return false
    })
    return { err }
  },
  template: \`<p v-if="err">sorry: {{ err }}</p>
  <Suspense v-else><Feed/>
    <template #fallback>…</template>
  </Suspense>\`,
}).mount('#app')

await new Promise((r) => setTimeout(r, 10))
console.log(html())`,
    answer: '<p>sorry: feed down</p>',
  },
]
