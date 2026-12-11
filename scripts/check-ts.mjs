/**
 * Type-check a TypeScript sample with the real compiler and print what a lesson may show.
 *
 *   node scripts/check-ts.mjs sample.ts [--run]
 *
 * Prints, in source order:
 *   - every diagnostic:            line 12 · error TS18047: 'x' is possibly 'null'.
 *   - every twoslash-style query:  line 6 · x: string
 *     (a comment line `//    ^?` asks for the type at the caret column on the line above)
 * Compiler options: strict by default; override with header lines like `// @strict: false`
 * or `// @exactOptionalPropertyTypes: true`. Extra files: start a section with `// @filename: b.ts`.
 * --run also strips the types (ts.transpileModule) and runs the JavaScript, printing its console output.
 */
import ts from 'typescript'
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const file = process.argv[2]
const run = process.argv.includes('--run')
if (!file) {
  console.error('usage: node scripts/check-ts.mjs <sample.ts> [--run]')
  process.exit(1)
}

const source = readFileSync(resolve(file), 'utf8').replace(/\r\n/g, '\n')

// Header options: // @name: value
const options = {
  strict: true,
  target: ts.ScriptTarget.ES2022,
  module: ts.ModuleKind.ESNext,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  lib: ['lib.es2023.d.ts', 'lib.dom.d.ts'],
  noEmit: true,
  skipLibCheck: true,
}
for (const m of source.matchAll(/^\/\/ @(\w+):\s*(.+)$/gm)) {
  if (m[1] === 'filename') continue
  const v = m[2].trim()
  options[m[1]] = v === 'true' ? true : v === 'false' ? false : /^\d+$/.test(v) ? Number(v) : v
}
if (typeof options.target === 'string') options.target = ts.ScriptTarget[options.target]

// Split into virtual files on // @filename: lines (the first section is main.ts unless named).
const files = new Map()
let name = 'main.ts'
let buf = []
for (const line of source.split('\n')) {
  const f = line.match(/^\/\/ @filename:\s*(\S+)/)
  if (f) {
    if (buf.join('\n').trim()) files.set(name, buf.join('\n'))
    name = f[1]
    buf = []
  } else buf.push(line)
}
files.set(name, buf.join('\n'))

const host = ts.createCompilerHost(options)
const realGet = host.getSourceFile
host.getSourceFile = (fileName, lang, ...rest) => {
  const base = fileName.replace(/^.*[\\/]/, '')
  const local = [...files.keys()].find((k) => fileName.endsWith('/' + k) || fileName === k || base === k)
  if (local && !fileName.includes('node_modules')) return ts.createSourceFile(fileName, files.get(local), lang, true)
  return realGet.call(host, fileName, lang, ...rest)
}
const realExists = host.fileExists
host.fileExists = (f) => [...files.keys()].some((k) => f.endsWith('/' + k) || f === k) || realExists.call(host, f)
const realRead = host.readFile
host.readFile = (f) => {
  const k = [...files.keys()].find((k) => f.endsWith('/' + k) || f === k)
  return k ? files.get(k) : realRead.call(host, f)
}

const roots = [...files.keys()].filter((k) => /\.(ts|tsx|mts|cts)$/.test(k))
const program = ts.createProgram(roots, options, host)
const checker = program.getTypeChecker()

function deepest(node, pos) {
  let found
  const visit = (n) => {
    if (pos >= n.getStart() && pos < n.getEnd()) {
      found = n
      n.forEachChild(visit)
    }
  }
  visit(node)
  return found
}

const multi = files.size > 1
for (const sf of program.getSourceFiles().filter((s) => roots.some((r) => s.fileName.endsWith(r)))) {
  const tag = multi ? `${sf.fileName.replace(/^.*[\\/]/, '')} ` : ''
  const lines = sf.text.split('\n')
  // Report line numbers as the lesson shows the code: with the ^? query lines removed.
  const isQuery = lines.map((t) => /^\s*\/\/\s*\^\?/.test(t))
  const shownLine = (i) => i + 1 - isQuery.slice(0, i).filter(Boolean).length
  const items = []
  for (const d of [...program.getSyntacticDiagnostics(sf), ...program.getSemanticDiagnostics(sf)]) {
    const { line } = sf.getLineAndCharacterOfPosition(d.start ?? 0)
    items.push([line, 0, `${tag}line ${shownLine(line)} · error TS${d.code}: ${ts.flattenDiagnosticMessageText(d.messageText, ' ').replace(/\s+/g, ' ')}`])
  }
  lines.forEach((text, i) => {
    const q = text.match(/^(\s*\/\/\s*)\^\?/)
    if (!q || i === 0) return
    const col = text.indexOf('^')
    const pos = sf.getPositionOfLineAndCharacter(i - 1, col)
    const node = deepest(sf, pos)
    if (!node) return
    const sym = checker.getSymbolAtLocation(node)
    const flags = ts.TypeFormatFlags.NoTruncation | ts.TypeFormatFlags.InTypeAlias
    // A type alias name shows its definition (Name = …); anything else shows its type (name: …).
    if (sym && sym.flags & ts.SymbolFlags.TypeAlias) {
      const shown = checker.typeToString(checker.getDeclaredTypeOfSymbol(sym), undefined, flags)
      items.push([i - 1, 1, `${tag}line ${shownLine(i - 1)} · ${node.getText()} = ${shown}`])
      return
    }
    const type = sym ? checker.getTypeOfSymbolAtLocation(sym, node) : checker.getTypeAtLocation(node)
    const shown = checker.typeToString(type, undefined, flags)
    items.push([i - 1, 1, `${tag}line ${shownLine(i - 1)} · ${node.getText()}: ${shown}`])
  })
  items.sort((a, b) => a[0] - b[0] || a[1] - b[1]).forEach((it) => console.log(it[2]))
}

if (run) {
  const main = files.get([...files.keys()][0])
  const js = ts.transpileModule(main, { compilerOptions: { ...options, noEmit: false, module: ts.ModuleKind.ESNext } }).outputText
  const out = join(mkdtempSync(join(tmpdir(), 'check-ts-')), 'main.mjs')
  writeFileSync(out, js)
  console.log('--- run')
  await import(pathToFileURL(out).href)
}
