import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Built with real webpack 5 and @module-federation/enhanced 2.9, served on localhost:3000 (host) and :3001 (cart),
 * opened in headless Edge (`node scripts/check-mfe-lesson.mjs src/lessons/mfe/version-negotiation`). Output copied
 * verbatim (the stray ")" at the end of the warning is the runtime's); identical over three runs. greet is a tiny
 * package installed in each app's own node_modules at a different version; webpack reads the version from its
 * package.json. Checked separately: with the versions swapped (host 2.1.0, cart 1.4.0) the host's 2.1.0 wins and the
 * warning names the cart, so the higher version wins, not the host. Only the cart's greet chunk is fetched.
 */
export const code = `// @file: host/node_modules/greet/package.json
{ "name": "greet", "version": "1.4.0" }

// @file: host/node_modules/greet/index.js
export const v = 'greet 1.4.0'

// @file: cart/node_modules/greet/package.json
{ "name": "greet", "version": "2.1.0" }

// @file: cart/node_modules/greet/index.js
export const v = 'greet 2.1.0'

// @file: cart/webpack.config.js
import { ModuleFederationPlugin } from
  '@module-federation/enhanced/webpack'
export default {
  plugins: [new ModuleFederationPlugin({
    name: 'cart',
    filename: 'remoteEntry.js',
    exposes: { './Cart': './src/Cart.js' },
    shared: { greet: { singleton: true,
      requiredVersion: '^2.0.0' } },
  })],
}

// @file: cart/src/Cart.js
import { v } from 'greet'
export const mount = () =>
  console.log('cart uses', v)

// @file: cart/src/index.js
console.log('cart on its own page')

// @file: host/webpack.config.js
import { ModuleFederationPlugin } from
  '@module-federation/enhanced/webpack'
const url = 'http://localhost:3001/remoteEntry.js'
export default {
  plugins: [new ModuleFederationPlugin({
    name: 'host',
    remotes: { cart: \`cart@\${url}\` },
    shared: { greet: { singleton: true,
      requiredVersion: '^1.0.0' } },
  })],
}

// @file: host/src/index.js
import('./bootstrap')

// @file: host/src/bootstrap.js
import { v } from 'greet'
import { mount } from 'cart/Cart'
console.log('host uses', v)
mount()

// @file: run.js
await open('/')`

/** The line that contains `text` (1-based), so steps can't drift from the code. */
const at = (text: string) => code.split('\n').findIndex((l) => l.includes(text)) + 1
/** The first line containing `text` after the line containing `from`: the host and the cart share some lines. */
const after = (from: string, text: string) => code.split('\n').findIndex((l, i) => i >= at(from) && l.includes(text)) + 1

/**
 * A plate in the scene. focus: in play now · held: a file or setting at rest · ok: loaded, ran, shared once · cost:
 * crossing between the apps, a requirement not met · idle: built but not loaded.
 */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** The host team's app (localhost:3000). */
  host: Plate[]
  /** The page in the browser: the versions offered in the share scope, and which one each app got. */
  page: Plate[]
  /** The cart team's app (localhost:3001). */
  remote: Plate[]
}

const OUT = [
  'browser · warn · [ Federation Runtime ] Version 2.1.0 from cart of shared singleton module greet does not satisfy the requirement of host which needs ^1.0.0)',
  'browser · host uses greet 2.1.0',
  'browser · cart uses greet 2.1.0',
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state'] = 'held', alert = false): Plate => ({ id, label, state, alert })
type S = Plate['state']
const host = (pkg: S = 'held', range: S = 'held', single: S = 'held', alert = false) => [
  p('h-pkg', 'greet 1.4.0', pkg),
  p('h-range', 'needs ^1.0.0', range, alert),
  p('h-single', 'singleton', single),
]
const remote = (pkg: S = 'held', range: S = 'held', single: S = 'held') => [
  p('r-pkg', 'greet 2.1.0', pkg),
  p('r-range', 'needs ^2.0.0', range),
  p('r-single', 'singleton', single),
]
const offered = (h: S = 'cost', c: S = 'cost') => [p('p-1', 'offer 1.4.0', h), p('p-2', 'offer 2.1.0', c)]

export const steps: Step[] = [
  {
    title: 'One library, two installs',
    caption:
      'Each app has its own node_modules. The host installed greet 1.4.0; webpack reads that number from the package’s package.json when it builds.',
    line: at('// @file: host/node_modules/greet/package.json'),
    host: host('focus'),
    page: [],
    remote: remote(),
    out: [],
  },
  {
    title: 'The cart moved to a new major',
    caption:
      'The cart team upgraded to greet 2.1.0. Two teams, two release schedules: on a real product this is the normal state, not an accident.',
    line: at('// @file: cart/node_modules/greet/package.json'),
    host: host(),
    page: [],
    remote: remote('focus'),
    out: [],
  },
  {
    title: 'The cart asks for ^2.0.0',
    caption:
      'shared lists greet as a singleton: one copy for the whole page. requiredVersion is the range the cart’s code was written against: any 2.x.',
    line: at("requiredVersion: '^2.0.0'"),
    host: host(),
    page: [],
    remote: remote('held', 'focus', 'focus'),
    out: [],
  },
  {
    title: 'The host asks for ^1.0.0',
    caption:
      'The host shares greet as a singleton too, but its code was written against 1.x. The two ranges don’t overlap: no single version can satisfy both.',
    line: at("requiredVersion: '^1.0.0'"),
    host: host('held', 'focus', 'focus'),
    page: [],
    remote: remote(),
    out: [],
  },
  {
    title: 'Both versions are offered',
    caption:
      'When the page starts, the host registers 1.4.0 in the share scope, and the cart’s init registers 2.1.0. Nothing is loaded yet: these are offers, each with a way to fetch it.',
    line: at("import('./bootstrap')"),
    host: host('ok'),
    page: offered(),
    remote: remote('ok'),
    out: [],
  },
  {
    title: 'singleton takes the highest',
    caption:
      'The host imports greet. Because it is a singleton, the runtime picks one version for everyone, and picks the highest offered: 2.1.0. That breaks the host’s range, so it warns, and carries on.',
    line: after('// @file: host/src/bootstrap.js', "import { v } from 'greet'"),
    host: host('held', 'cost', 'focus', true),
    page: [...offered('idle', 'ok'), p('p-pick', 'picked 2.1.0', 'focus')],
    remote: remote('ok'),
    out: upTo(1),
  },
  {
    title: 'The host runs a major it never asked for',
    caption:
      'The host’s code now calls greet 2.1.0. A warning in the console is all that marks it; whether 2.x is compatible enough is down to luck.',
    line: at("console.log('host uses', v)"),
    host: host('held', 'cost', 'ok', true),
    page: [...offered('idle', 'ok'), p('p-pick', 'picked 2.1.0', 'ok'), p('p-host', 'host: 2.1.0', 'focus')],
    remote: remote('ok'),
    out: upTo(2),
  },
  {
    title: 'One copy for everyone',
    caption:
      'The cart gets the same 2.1.0, which is what singleton promised. The host’s 1.4.0 was offered and never fetched: only the cart’s greet chunk left a server.',
    line: at('mount()'),
    host: host('idle', 'cost', 'ok', true),
    page: [...offered('idle', 'ok'), p('p-pick', 'picked 2.1.0', 'ok'), p('p-host', 'both: 2.1.0', 'ok')],
    remote: remote('ok', 'ok', 'ok'),
    out: OUT,
  },
]
