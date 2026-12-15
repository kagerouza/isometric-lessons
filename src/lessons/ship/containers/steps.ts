import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with `node scripts/check-pg-lesson.mjs src/lessons/ship/containers`. Output copied verbatim; identical over
 * three runs. Docker is not installed here: the builder is a model of Docker's (BuildKit's) layer cache in plain Node,
 * with node:crypto sha256 for layer ids. Image sizes are made-up round numbers.
 */
export const code = `const { createHash } = require('crypto')

// A model of Docker's layer cache (no Docker here):
// a layer's id hashes its parent's id, its line
// and the files it copies. Sizes are made up.
const hash = (s) => createHash('sha256')
  .update(s).digest('hex').slice(0, 6)
const MB = { 'FROM node:20': 1100,
  'FROM node:20-slim': 200, 'RUN npm ci': 190,
  'RUN npm ci --omit=dev': 30 }
const cache = new Set()

function build(lines, files) {
  let id = '', mb = 0, ran = [], layers = []
  for (const line of lines) {
    const [op, src] = line.split(' ')
    const pre = src === '.' ? '' : src.split('*')[0]
    const took = Object.keys(files).filter((f) =>
      op === 'COPY' && f.startsWith(pre))
    id = hash(id + line + took.map((f) => files[f]))
    if (!cache.has(id) && op === 'RUN')
      ran.push(line.slice(4)) // the slow part
    cache.add(id)
    mb += MB[line] ?? 0
    layers.push(took)
  }
  console.log(\`\${id} ran: \${ran.join(', ')}\`)
  return { id, mb, layers }
}

const v1 = { 'package.json': 'deps 1',
  'app.js': 'hi', '.npmrc': 'token=npm_42' }
const v2 = { ...v1, 'app.js': 'hi!' }

const naive = ['FROM node:20', 'COPY . .',
  'RUN npm ci', 'RUN npm run build']
build(naive, v1)
build(naive, v2) // app.js changed
const deps = ['FROM node:20',
  'COPY package*.json ./', 'RUN npm ci',
  'COPY . .', 'RUN npm run build']
build(deps, v1)
const app = build(deps, v2) // app.js changed

const slim = build(['FROM node:20-slim',
  'COPY package*.json ./',
  'RUN npm ci --omit=dev', 'COPY dist ./dist'],
  { ...v2, dist: app.id })
console.log(\`size \${app.mb} MB, slim \${slim.mb} MB\`)

const rm = build([...deps, 'RUN rm .npmrc'], v2)
const n = rm.layers.findIndex((l) =>
  l.includes('.npmrc'))
console.log('.npmrc is in layer', n + 1)`

/** The real Dockerfile the lesson's model stands for. Shown in both languages; it is code, so never translated. */
export const DOCKERFILE = `# syntax=docker/dockerfile:1
FROM node:20 AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN --mount=type=secret,id=npmrc,target=/root/.npmrc \\
    npm ci
COPY . .
RUN npm run build

FROM node:20-slim
WORKDIR /app
ENV NODE_ENV=production
COPY package.json package-lock.json ./
RUN --mount=type=secret,id=npmrc,target=/root/.npmrc \\
    npm ci --omit=dev
COPY --from=build /app/dist ./dist
USER node
CMD ["node", "dist/server.js"]

# .dockerignore
.git
.env
.npmrc
node_modules

# docker build --secret id=npmrc,src=$HOME/.npmrc .`

/** One file, Dockerfile line or image fact. run: built now · rest: at rest · good: cached or safe · bad: wasted or leaked · off: idle. */
export interface Piece {
  id: string
  label: string
  state: 'run' | 'rest' | 'good' | 'bad' | 'off'
}

export interface Step extends BaseStep {
  /** Left: the build context (the files sent to the builder). */
  files: Piece[]
  /** Middle: the Dockerfile's lines, coloured by what the cache did with each. */
  lines: Piece[]
  /** Right: the image that comes out. */
  image: Piece[]
}

const OUT = [
  'be9c87 ran: npm ci, npm run build',
  '4c0aad ran: npm ci, npm run build',
  'e13209 ran: npm ci, npm run build',
  '593760 ran: npm run build',
  '5c2520 ran: npm ci --omit=dev',
  'size 1290 MB, slim 230 MB',
  'cf300e ran: rm .npmrc',
  '.npmrc is in layer 4',
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Piece['state']): Piece => ({ id, label, state })
type S = Piece['state']

const pkg = (s: S = 'rest') => p('f-pkg', 'package.json', s)
const app = (changed: boolean, s: S = 'rest') => p('f-app', changed ? 'app.js: hi!' : 'app.js: hi', s)
const npmrc = (s: S = 'rest') => p('f-npmrc', '.npmrc', s)
const ctx = (changed: boolean, a: S = 'rest', n: S = 'rest') => [pkg(), app(changed, a), npmrc(n)]

const naive = (a: S, b: S, c: S, d: S) => [
  p('l-from', 'FROM node:20', a),
  p('l-all', 'COPY . .', b),
  p('l-ci', 'RUN npm ci', c),
  p('l-build', 'RUN npm run build', d),
]
const deps = (a: S, b: S, c: S, d: S, e: S) => [
  p('l-from', 'FROM node:20', a),
  p('l-pkg', 'COPY package*.json', b),
  p('l-ci', 'RUN npm ci', c),
  p('l-all', 'COPY . .', d),
  p('l-build', 'RUN npm run build', e),
]
const slim = (s: S) => [
  p('s-from', 'FROM node:20-slim', s),
  p('s-pkg', 'COPY package*.json', s),
  p('s-ci', 'RUN npm ci --omit…', s),
  p('s-dist', 'COPY dist ./dist', s),
]
const img = (id: string, s: S = 'run') => p(`i-${id}`, `image ${id}`, s)

export const steps: Step[] = [
  {
    title: 'A layer’s id is a hash',
    caption:
      'Docker builds an image one Dockerfile line at a time, and each line becomes a layer. In this model a layer’s id hashes its parent’s id, the line and the bytes it copies. Same inputs, same id: reuse it.',
    line: 20,
    files: ctx(false),
    lines: naive('off', 'off', 'off', 'off'),
    image: [],
    out: [],
  },
  {
    title: 'The first build runs everything',
    caption:
      'The cache is empty, so every line builds a new layer: npm ci installs the dependencies and npm run build compiles. Only RUN lines are printed, because they are the slow part.',
    line: 37,
    files: ctx(false),
    lines: naive('run', 'run', 'run', 'run'),
    image: [img('be9c87')],
    out: upTo(1),
  },
  {
    title: 'One line of code changes',
    caption:
      'app.js changed, so COPY . . hashes different bytes and gets a new id. Every layer after it has a new parent, so npm ci reinstalls exactly the same dependencies. On every commit.',
    line: 38,
    files: ctx(true, 'run'),
    lines: naive('good', 'run', 'bad', 'run'),
    image: [img('4c0aad')],
    out: upTo(2),
  },
  {
    title: 'Copy the manifest first',
    caption:
      'The usual fix: copy only package.json and the lockfile, install, and copy the rest after. The first build of this Dockerfile runs everything once; FROM node:20 is already cached.',
    line: 42,
    files: ctx(false),
    lines: deps('good', 'run', 'run', 'run', 'run'),
    image: [img('e13209')],
    out: upTo(3),
  },
  {
    title: 'A code change keeps npm ci',
    caption:
      'The same change to app.js. The npm ci layer’s inputs are its parent and the manifest, and neither changed, so it is reused. Only COPY . . and the build run again.',
    line: 43,
    files: ctx(true, 'run'),
    lines: deps('good', 'good', 'good', 'run', 'run'),
    image: [img('593760')],
    out: upTo(4),
  },
  {
    title: 'A second stage for what ships',
    caption:
      'The image still carries the full node:20 base with its compilers, every devDependency and the source. A second stage starts from node:20-slim, installs production dependencies and copies only the built dist.',
    line: 47,
    files: [pkg(), p('f-dist', 'built dist', 'rest')],
    lines: slim('run'),
    image: [img('5c2520')],
    out: upTo(5),
  },
  {
    title: 'The image that ships is smaller',
    caption:
      'Only the last stage becomes the image. The build stage’s 1290 MB stays on the build machine; what you push and pull is 230 MB, with no compiler, no devDependencies and no source.',
    line: 49,
    files: [pkg(), p('f-dist', 'built dist', 'rest')],
    lines: slim('good'),
    image: [p('i-big', 'build 1290 MB', 'off'), p('i-slim', 'ships 230 MB', 'good')],
    out: upTo(6),
  },
  {
    title: 'Delete the token afterwards',
    caption:
      'COPY . . also copied .npmrc, the private registry token. A later line deletes it, and the file is gone from the image’s filesystem. Everything above it came from the cache.',
    line: 51,
    files: ctx(true, 'rest', 'run'),
    lines: [...deps('good', 'good', 'good', 'good', 'good'), p('l-rm', 'RUN rm .npmrc', 'run')],
    image: [img('cf300e')],
    out: upTo(7),
  },
  {
    title: 'Still in layer 4',
    caption:
      'A layer is a saved archive of what its line changed. rm adds a sixth layer that hides the file; layer 4 still holds it. Anyone who can pull the image can unpack that layer and read the token.',
    line: 54,
    files: ctx(true, 'rest', 'bad'),
    lines: [...deps('off', 'off', 'off', 'bad', 'off'), p('l-rm', 'RUN rm .npmrc', 'off')],
    image: [img('cf300e', 'rest'), p('i-leak', '.npmrc in L4', 'bad')],
    out: OUT,
  },
  {
    title: 'Never let it into a layer',
    caption:
      'The fix is to keep it out: list .npmrc in .dockerignore, and give npm ci the token with RUN --mount=type=secret, which exists only while that line runs. The slim stage never copied it at all.',
    line: 46,
    files: ctx(true, 'rest', 'off'),
    lines: slim('good'),
    image: [p('i-slim', 'ships 230 MB', 'good'), p('i-clean', 'no .npmrc', 'good')],
    out: OUT,
  },
]
