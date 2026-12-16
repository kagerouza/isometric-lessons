/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-vue-lesson.mjs (real Vue 3.5 and Pinia), three times
 * with identical output. Quizzes leave out the `import … from 'vue'` line; the checker adds it. Answers are the printed
 * lines joined with " · ".
 */
export const quizzes = [
  {
    code: `import { createSSRApp } from 'vue'
import { renderToString } from 'vue/server-renderer'

// PR: "Give each field a unique id for its label."
let n = 0
const Field = {
  setup: () => ({ id: 'f' + ++n }),
  template: '<label :for="id">Name</label><input :id="id">',
}

const out = await renderToString(createSSRApp(Field))
console.log(out)
document.querySelector('#app').innerHTML = out
createSSRApp(Field).mount('#app')
console.log(html())`,
    answer: '<!--[--><label for="f1">Name</label><input id="f1"><!--]--> · warn · [Vue warn]: Hydration attribute mismatch on <label for="f1"> · error · Hydration completed but contains mismatches. · warn · [Vue warn]: Hydration attribute mismatch on <input id="f1"> · <!--[--><label for="f2">Name</label><input id="f2"><!--]-->',
  },
  {
    code: `import { createSSRApp, ref, onMounted, watch } from 'vue'
import { renderToString } from 'vue/server-renderer'

const App = {
  setup() {
    console.log('setup')
    const n = ref(1)
    onMounted(() => console.log('mounted'))
    watch(n, () => console.log('changed'))
    n.value = 2
    return { n }
  },
  template: '<p>{{ n }}</p>',
}

console.log(await renderToString(createSSRApp(App)))`,
    answer: 'setup · <p>2</p>',
  },
  {
    code: `import { createSSRApp, h } from 'vue'
import { renderToString } from 'vue/server-renderer'

const Price = {
  async setup() {
    const eur = await Promise.resolve(9)
    return () => h('b', eur + ' €')
  },
}

const html1 = await renderToString(
  createSSRApp({ render: () => h('p', h(Price)) }),
)
console.log(html1)`,
    answer: '<p><b>9 €</b></p>',
  },
]
