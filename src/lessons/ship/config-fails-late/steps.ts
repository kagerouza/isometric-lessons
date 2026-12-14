import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with node scripts/check-pg.mjs (plain Node, no database), three times with identical output. The deploy's
 * environment is an object instead of process.env so the sample shows exactly what was set. The server listens on
 * port 0 on 127.0.0.1, answers one request from the sample itself, and closes.
 */
export const code = `const http = require('http')
// What the deploy set: PORT empty, no PAYMENTS_URL.
const env = { PORT: '', PAYMENTS_ON: 'false' }

// As written: each value is read where it's used.
const app = http.createServer((req, res) => {
  if (env.PAYMENTS_ON) {
    res.end(\`POST \${env.PAYMENTS_URL}/charge\`)
  } else res.end('payments off')
})

async function deploy() {
  const port = Number(env.PORT)
  console.log(\`PORT "\${env.PORT}" → port \${port}\`)
  app.listen(port, '127.0.0.1')
  await new Promise((r) => app.once('listening', r))
  console.log('deploy: started, health OK')
  const u = \`http://127.0.0.1:\${app.address().port}\`
  const res = await fetch(u)
  console.log('first order:', await res.text())
  app.close()
}

// Fixed: check every value once, at startup.
function loadConfig(env) {
  const errors = []
  if (!/^\\d+$/.test(env.PORT ?? ''))
    errors.push('PORT must be a number')
  if (!['true', 'false'].includes(env.PAYMENTS_ON))
    errors.push('PAYMENTS_ON must be true or false')
  if (!env.PAYMENTS_URL)
    errors.push('PAYMENTS_URL is missing')
  if (errors.length)
    throw new Error(errors.join('\\n'))
  return {
    port: Number(env.PORT),
    paymentsOn: env.PAYMENTS_ON === 'true',
    paymentsUrl: env.PAYMENTS_URL,
  }
}

deploy().then(() => {
  try { loadConfig(env) } catch (e) {
    console.log(\`refused to start:\\n\${e.message}\`)
  }
})`

/** One plate in the scene. run: in flight now · rest: running / at rest · ok: served, healthy, the fix ·
 * bad: failed, dropped, wrong · idle: stopped or doing nothing. ring marks the failure point. */
export interface Plate {
  id: string
  label: string
  state: 'run' | 'rest' | 'ok' | 'bad' | 'idle'
  ring?: boolean
}

export interface Step extends BaseStep {
  left: Plate[]
  mid: Plate[]
  right: Plate[]
}

/** Pad names, left to right. */
export const PADS = ['environment', 'the app', 'traffic'] as const

const OUT = [
  "PORT \"\" → port 0",
  "deploy: started, health OK",
  "first order: POST undefined/charge",
  "refused to start:",
  "PORT must be a number",
  "PAYMENTS_URL is missing",
]
const upTo = (n: number) => OUT.slice(0, n)

export const steps: Step[] = [
  {
    title: 'What the deploy set',
    caption:
      'The new release has three settings. PORT came through empty, PAYMENTS_ON is the text "false", and nobody added PAYMENTS_URL. Every value in an environment is a string or missing.',
    line: 3,
    left: [
      { id: 'port', label: 'PORT ""', state: 'rest' },
      { id: 'on', label: 'ON \'false\'', state: 'rest' },
      { id: 'url', label: 'URL unset', state: 'idle' },
    ],
    mid: [],
    right: [],
    out: [],
  },
  {
    title: 'Read where it is used',
    caption:
      'The handler reads env.PAYMENTS_ON and env.PAYMENTS_URL when a request arrives. Nothing looks at them at startup, so a bad value waits until a customer finds it.',
    line: 6,
    left: [
      { id: 'port', label: 'PORT ""', state: 'rest' },
      { id: 'on', label: 'ON \'false\'', state: 'rest' },
      { id: 'url', label: 'URL unset', state: 'idle' },
    ],
    mid: [
      { id: 'handler', label: 'handler: lazy', state: 'rest' },
    ],
    right: [],
    out: [],
  },
  {
    title: 'An empty port is 0',
    caption:
      'Number("") is 0, not NaN. listen(0) asks the OS for any free port, so the app starts fine on a port the load balancer does not know about.',
    line: 13,
    left: [
      { id: 'port', label: 'PORT ""', state: 'run' },
      { id: 'on', label: 'ON \'false\'', state: 'rest' },
      { id: 'url', label: 'URL unset', state: 'idle' },
    ],
    mid: [
      { id: 'handler', label: 'handler: lazy', state: 'rest' },
      { id: 'listen', label: 'listen(0)', state: 'bad', ring: true },
    ],
    right: [],
    out: upTo(1),
  },
  {
    title: 'The deploy goes green',
    caption:
      'The process is up and a basic health check answers. Every check the pipeline runs passes, because none of them reads the payment settings.',
    line: 17,
    left: [
      { id: 'port', label: 'PORT ""', state: 'rest' },
      { id: 'on', label: 'ON \'false\'', state: 'rest' },
      { id: 'url', label: 'URL unset', state: 'idle' },
    ],
    mid: [
      { id: 'handler', label: 'handler: lazy', state: 'rest' },
      { id: 'listen', label: 'listen(0)', state: 'bad' },
    ],
    right: [
      { id: 'health', label: 'health: 200', state: 'ok' },
    ],
    out: upTo(2),
  },
  {
    title: '"false" is true',
    caption:
      'The first order arrives. Any non-empty string is truthy, "false" and "0" included, so the payments branch runs although the team switched it off.',
    line: 7,
    left: [
      { id: 'port', label: 'PORT ""', state: 'rest' },
      { id: 'on', label: 'ON \'false\'', state: 'run' },
      { id: 'url', label: 'URL unset', state: 'idle' },
    ],
    mid: [
      { id: 'handler', label: 'if ("false")', state: 'bad', ring: true },
      { id: 'listen', label: 'listen(0)', state: 'bad' },
    ],
    right: [
      { id: 'health', label: 'health: 200', state: 'ok' },
      { id: 'order', label: 'GET /order', state: 'run' },
    ],
    out: upTo(2),
  },
  {
    title: 'undefined in the URL',
    caption:
      'A missing variable reads as undefined, and a template string turns it into the text "undefined". The app sends the charge to undefined/charge: the first customer finds the bug, minutes after the deploy succeeded.',
    line: 8,
    left: [
      { id: 'port', label: 'PORT ""', state: 'rest' },
      { id: 'on', label: 'ON \'false\'', state: 'rest' },
      { id: 'url', label: 'URL unset', state: 'bad', ring: true },
    ],
    mid: [
      { id: 'handler', label: 'if ("false")', state: 'bad' },
      { id: 'listen', label: 'listen(0)', state: 'bad' },
    ],
    right: [
      { id: 'health', label: 'health: 200', state: 'ok' },
      { id: 'order', label: 'POST undefined', state: 'bad', ring: true },
    ],
    out: upTo(3),
  },
  {
    title: 'Check once, at startup',
    caption:
      'The fix reads every setting in one function before the server starts. If the config is wrong, the new version never takes traffic and the old one keeps serving.',
    line: 25,
    left: [
      { id: 'port', label: 'PORT ""', state: 'rest' },
      { id: 'on', label: 'ON \'false\'', state: 'rest' },
      { id: 'url', label: 'URL unset', state: 'idle' },
    ],
    mid: [
      { id: 'load', label: 'loadConfig(env)', state: 'run' },
    ],
    right: [],
    out: upTo(3),
  },
  {
    title: 'Collect every problem',
    caption:
      'Each check pushes a message instead of throwing at the first one. Someone fixing a broken deploy wants the whole list, not one error per attempt.',
    line: 27,
    left: [
      { id: 'port', label: 'PORT ""', state: 'rest' },
      { id: 'on', label: 'ON \'false\'', state: 'rest' },
      { id: 'url', label: 'URL unset', state: 'idle' },
    ],
    mid: [
      { id: 'load', label: 'loadConfig(env)', state: 'run' },
      { id: 'cport', label: 'PORT: number?', state: 'bad' },
      { id: 'con', label: 'ON: true/false', state: 'ok' },
      { id: 'curl', label: 'URL: set?', state: 'bad' },
    ],
    right: [],
    out: upTo(3),
  },
  {
    title: 'Refuse to start',
    caption:
      'Two problems, one error. The process exits before listening, so the deploy fails in the pipeline, where the old version is still serving, not in front of a customer.',
    line: 34,
    left: [
      { id: 'port', label: 'PORT ""', state: 'rest' },
      { id: 'on', label: 'ON \'false\'', state: 'rest' },
      { id: 'url', label: 'URL unset', state: 'idle' },
    ],
    mid: [
      { id: 'load', label: 'loadConfig(env)', state: 'bad', ring: true },
      { id: 'cport', label: 'PORT: number?', state: 'bad' },
      { id: 'con', label: 'ON: true/false', state: 'ok' },
      { id: 'curl', label: 'URL: set?', state: 'bad' },
    ],
    right: [
      { id: 'old', label: 'v1 serving', state: 'ok' },
    ],
    out: OUT,
  },
  {
    title: 'Typed from here on',
    caption:
      'With good values, loadConfig returns a number and a real boolean. The rest of the code reads config.paymentsOn, never process.env, so the string rules stop at this one function.',
    line: 35,
    left: [
      { id: 'port', label: 'PORT ""', state: 'rest' },
      { id: 'on', label: 'ON \'false\'', state: 'rest' },
      { id: 'url', label: 'URL unset', state: 'idle' },
    ],
    mid: [
      { id: 'port2', label: 'port: number', state: 'ok' },
      { id: 'on2', label: 'payments: bool', state: 'ok' },
      { id: 'url2', label: 'paymentsUrl', state: 'ok' },
    ],
    right: [
      { id: 'old', label: 'v1 serving', state: 'ok' },
    ],
    out: OUT,
  },
]
