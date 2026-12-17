/**
 * Quiz code and answers: language-neutral. Each was built and run with scripts/check-mfe-lesson.mjs (real webpack 5 +
 * @module-federation/enhanced 2.9, headless Edge), three times with identical output. Answers are the printed lines
 * joined with " · " (the second line of quiz 1 ends in a space in the runtime's own message).
 */
export const quizzes = [
  {
    code: `// @file: header/webpack.config.js
import { ModuleFederationPlugin } from
  '@module-federation/enhanced/webpack'
export default {
  plugins: [new ModuleFederationPlugin({
    name: 'header',
    filename: 'remoteEntry.js',
    exposes: { './Header': './src/Header.js' },
  })],
}

// @file: header/src/Header.js
export const mount = (el) =>
  (el.textContent = 'header v1')

// @file: header/src/index.js
console.log('header on its own page')

// @file: host/webpack.config.js
import { ModuleFederationPlugin } from
  '@module-federation/enhanced/webpack'
const url = 'http://localhost:3001/remoteEntry.js'
export default {
  plugins: [new ModuleFederationPlugin({
    name: 'host',
    remotes: { header: \`header@\${url}\` },
    shared: ['react'],
  })],
}

// @file: host/src/index.js
import { version } from 'react'
console.log('react', version)

// @file: run.js
await open('/')`,
    answer:
      'browser · error · loadShareSync failed! The function should not be called unless you set "eager:true". If you do not set it, and encounter this issue, you can check whether an async boundary is implemented. · browser · error · The original error message is as follows:  · browser · error · Error: [ Federation Runtime ]: Invalid loadShareSync function call from runtime #RUNTIME-006',
  },
  {
    code: `// @file: header/webpack.config.js
import { ModuleFederationPlugin } from
  '@module-federation/enhanced/webpack'
export default {
  plugins: [new ModuleFederationPlugin({
    name: 'header',
    filename: 'remoteEntry.js',
    exposes: { './Header': './src/Header.js' },
  })],
}

// @file: header/src/Header.js
export const mount = (el) =>
  (el.textContent = 'header v1')

// @file: header/src/index.js
console.log('header on its own page')

// @file: host/webpack.config.js
import { ModuleFederationPlugin } from
  '@module-federation/enhanced/webpack'
const url = 'http://localhost:3001/remoteEntry.js'
export default {
  plugins: [new ModuleFederationPlugin({
    name: 'host',
    remotes: { header: \`header@\${url}\` },
    shared: { react: { eager: true } },
  })],
}

// @file: host/src/index.js
import { version } from 'react'
console.log('react', version)

// @file: run.js
await open('/')
console.log(files('host').join(' '))`,
    answer: 'browser · react 19.3.1 · index.html main.js mf-manifest.json mf-stats.json',
  },
  {
    code: `// PR: "Tidy the exposes key."
// @file: header/webpack.config.js
import { ModuleFederationPlugin } from
  '@module-federation/enhanced/webpack'
export default {
  plugins: [new ModuleFederationPlugin({
    name: 'header',
    filename: 'remoteEntry.js',
    exposes: { Header: './src/Header.js' },
  })],
}

// @file: header/src/Header.js
export const mount = (el) =>
  (el.textContent = 'header v1')

// @file: header/src/index.js
console.log('header on its own page')

// @file: host/webpack.config.js
import { ModuleFederationPlugin } from
  '@module-federation/enhanced/webpack'
const url = 'http://localhost:3001/remoteEntry.js'
export default {
  plugins: [new ModuleFederationPlugin({
    name: 'host',
    remotes: { header: \`header@\${url}\` },
  })],
}

// @file: host/src/index.js
import('./bootstrap')

// @file: host/src/bootstrap.js
import { mount } from 'header/Header'
mount(document.getElementById('root'))

// @file: run.js
await open('/')`,
    answer: 'browser · error · Uncaught (in promise) Error: Module "./Header" does not exist in container.',
  },
]
