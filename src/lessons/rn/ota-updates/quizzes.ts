/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-rn.mjs (React Native 0.89 under Jest), three
 * times with identical output; answers are the printed lines, joined with " · ".
 */
export const quizzes = [
  {
    code: `// PR: "Checkout hotfix as an OTA update. Same
// runtimeVersion (1.0), so only 1.0 phones get it."
import { NativeModules, TurboModuleRegistry }
  from 'react-native'

// Binary 1.0 in the store has no Haptics module.
// This branch added it on the native side, but
// no new binary was released.
delete NativeModules.Haptics

const update = {
  runtime: '1.0',
  run() {
    const Haptics =
      TurboModuleRegistry.getEnforcing('Haptics')
    Haptics.tap()
    return 'checkout ok'
  },
}

const phone = { binary: '1.0' }
if (update.runtime === phone.binary) {
  try {
    console.log(update.run())
  } catch (e) {
    console.log('crash:', e.message.split('): ')[1]
      .split('.')[0])
  }
}`,
    answer: "crash: 'Haptics' could not be found",
  },
  {
    code: `import { NativeModules, TurboModuleRegistry }
  from 'react-native'

// The same JS bundle on two binaries.
function scanButton() {
  const Scanner = TurboModuleRegistry.get('Scanner')
  if (!Scanner) return 'type the code'
  return Scanner.scan()
}

for (const binary of ['1.0', '1.1']) {
  delete NativeModules.Scanner
  if (binary === '1.1') {
    NativeModules.Scanner = { scan: () => 'EAN 42' }
  }
  console.log(binary, '·', scanButton())
}`,
    answer: "1.0 · type the code · 1.1 · EAN 42",
  },
  {
    code: `import { NativeModules, TurboModuleRegistry }
  from 'react-native'

// Binary 1.0: there is no Scanner module.
delete NativeModules.Scanner
const scanner = () =>
  TurboModuleRegistry.getEnforcing('Scanner')

// Two ways to write JS bundle 1.1.
const bundles = {
  eager() {
    const Scanner = scanner()
    return { onScan: () => Scanner.scan() }
  },
  lazy() {
    return { onScan: () => scanner().scan() }
  },
}

for (const [name, start] of
  Object.entries(bundles)) {
  try {
    const app = start()
    console.log(name, '· home screen')
    app.onScan()
  } catch {
    console.log(name, '· crash')
  }
}`,
    answer: "eager · crash · lazy · home screen · lazy · crash",
  },
]
