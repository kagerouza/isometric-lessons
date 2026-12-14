/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-rn.mjs (React Native 0.80 under Jest), three
 * times with identical output; answers are the printed lines, joined with " · ".
 */
export const quizzes = [
  {
    code: `// PR: "Use the Biometrics TurboModule to unlock
// the wallet."
import { TurboModuleRegistry } from 'react-native'

const bio = TurboModuleRegistry.get('Biometrics')
try {
  bio.authenticate('Unlock wallet')
  console.log('unlocked')
} catch (e) {
  console.log(e.constructor.name, e.message)
}`,
    answer: "TypeError Cannot read properties of null (reading 'authenticate')",
  },
  {
    code: `// The old bridge, modelled as in the lesson.
const native = { getWidth: () => 390 }
const bridge = {
  call(method, reply) {
    setTimeout(() => reply(native[method]()), 0)
  },
}
let width = 0
bridge.call('getWidth', (w) => (width = w))
const columns = Math.floor(width / 120)
console.log('columns:', columns)`,
    answer: 'columns: 0',
  },
  {
    code: `import { NativeModules, TurboModuleRegistry } from
  'react-native'

console.log(typeof NativeModules.Camera)
console.log(TurboModuleRegistry.get('Camera'))`,
    answer: 'undefined · null',
  },
]
