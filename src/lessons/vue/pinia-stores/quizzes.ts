/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-vue-lesson.mjs (real Vue 3.5 and
 * Pinia), three times with identical output. Quizzes that don't import from 'vue' get its common imports added by the
 * checker. Answers are the printed lines joined with " · ".
 */
export const quizzes = [
  {
    code: `import { ref } from 'vue'
import { createPinia, setActivePinia, defineStore } from 'pinia'
setActivePinia(createPinia())

// PR: "Logout resets the session store."
const useSession = defineStore('session', () => {
  const user = ref('ana')
  return { user }
})

const session = useSession()
try {
  session.$reset()
} catch (e) {
  console.log(e.message)
}
console.log('user:', session.user)`,
    answer: '🍍: Store "session" is built using the setup syntax and does not implement $reset(). · user: ana',
  },
  {
    code: `import { createPinia, setActivePinia, defineStore } from 'pinia'

const useCart = defineStore('cart', {
  state: () => ({ items: [] }),
})

try {
  useCart()
} catch (e) {
  console.log(e.message.split('. ')[0])
}
setActivePinia(createPinia())
console.log(useCart().items.length)`,
    answer: '[🍍]: "getActivePinia()" was called but there was no active Pinia · 0',
  },
  {
    code: `import { createPinia, setActivePinia, defineStore } from 'pinia'
setActivePinia(createPinia())

const useCart = defineStore('cart', {
  state: () => ({ items: [] }),
  actions: {
    add(name) { this.items.push(name) },
  },
})

const cart = useCart()
const { add, items } = cart
add('tea')
add('jam')
console.log(cart.items.length, items.length)`,
    answer: '2 2',
  },
]
