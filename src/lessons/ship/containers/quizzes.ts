/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-pg.mjs three times with identical output;
 * answers are stdout, lines joined with " · ". The builder in each is a model of Docker's layer cache (no Docker here).
 */
export const quizzes = [
  {
    code: `// PR: "The registry token is copied in only for
// npm ci and removed in the same RUN line."
const lines = ['FROM node:20-slim',
  'COPY package.json .', 'COPY .npmrc .',
  'RUN npm ci && rm .npmrc', 'COPY . .']
const context = ['package.json', '.npmrc', 'app.js']

// Model: a layer stores the files its line adds;
// rm only hides a file from the layers above it.
const layers = [], files = new Set()
for (const line of lines) {
  const [op, src] = line.split(' ')
  const added = op !== 'COPY' ? []
    : src === '.' ? context : [src]
  added.forEach((f) => files.add(f))
  if (line.includes('rm .npmrc'))
    files.delete('.npmrc')
  layers.push(added)
}
const holds = layers.map((l, i) => i + 1)
  .filter((n) => layers[n - 1].includes('.npmrc'))
console.log('layers with .npmrc:', holds.join(', '))
console.log('in the image:', files.has('.npmrc'))`,
    answer: "layers with .npmrc: 3, 5 · in the image: true",
  },
  {
    code: `const { createHash } = require('crypto')

// Model of the layer cache: a layer's id hashes
// its parent's id and its line, ARGs filled in.
const hash = (s) => createHash('sha256')
  .update(s).digest('hex')
const cache = new Set()
function build(lines, sha) {
  let id = '', ran = []
  for (const line of lines) {
    const text = line.replace('$GIT_SHA', sha)
    id = hash(id + text)
    if (!cache.has(id) && text.startsWith('RUN'))
      ran.push(text.slice(4))
    cache.add(id)
  }
  console.log(sha, 'ran:', ran.join(', ') || '-')
}

// A docs-only commit: every copied file is the
// same, only the commit sha differs.
const df = ['FROM node:20', 'ARG GIT_SHA',
  'LABEL revision=$GIT_SHA',
  'COPY package*.json ./', 'RUN npm ci',
  'COPY . .', 'RUN npm run build']
build(df, 'a1f3')
build(df, 'b7c2')`,
    answer: "a1f3 ran: npm ci, npm run build · b7c2 ran: npm ci, npm run build",
  },
  {
    code: `const { createHash } = require('crypto')

// Model of the layer cache: a layer's id hashes its
// parent's id, its line and the files it copies.
const hash = (s) => createHash('sha256')
  .update(s).digest('hex')
const cache = new Set()
function build(lines, files) {
  let id = '', ran = []
  for (const line of lines) {
    const [op, src] = line.split(' ')
    const pre = src === '.' ? '' : src.split('*')[0]
    const took = Object.keys(files).filter((f) =>
      op === 'COPY' && f.startsWith(pre))
    id = hash(id + line + took.map((f) => files[f]))
    if (!cache.has(id) && op === 'RUN')
      ran.push(line.slice(4))
    cache.add(id)
  }
  return { id, ran: ran.join(', ') || '-' }
}

const stage1 = ['FROM node:20',
  'COPY package*.json ./', 'RUN npm ci',
  'COPY . .', 'RUN npm run build']
const stage2 = ['FROM node:20-slim',
  'COPY package*.json ./', 'RUN npm ci --omit=dev',
  'COPY dist ./dist'] // dist from stage 1
function release(files) {
  const b = build(stage1, files)
  const f = build(stage2, { ...files, dist: b.id })
  console.log(\`\${b.ran} | \${f.ran}\`)
}
const v1 = { 'package.json': 'deps 1',
  'app.js': 'hi' }
release(v1)
release({ ...v1, 'app.js': 'hi!' })
release({ ...v1, 'package.json': 'deps 2' })`,
    answer: "npm ci, npm run build | npm ci --omit=dev · npm run build | - · npm ci, npm run build | npm ci --omit=dev",
  },
]
