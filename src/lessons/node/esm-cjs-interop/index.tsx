import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function EsmCjsInteropLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="esm-cjs-interop.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'running now, or crossing' },
          { swatch: 'bg-macro', label: 'loaded, in a loader’s cache' },
          { swatch: 'bg-micro', label: 'finished, handed over' },
          { swatch: 'bg-webapi', label: 'refused, or a second copy' },
        ]}
        az={{ steps: az.steps, legend: az.legend }}
        renderScene={(step, i) => <Scene step={step} stepIndex={i} />}
      />

      {lang === 'az' ? (
        <az.ArticleAz />
      ) : (
        <Article>
          <Section title="The mental model">
            <p>
              Node has two module loaders side by side. The <Term>CommonJS loader</Term> (see{' '}
              <LessonLink course="node" slug="commonjs">CommonJS from the inside</LessonLink>) wraps a file in a
              function and runs it the moment you call <Code>require</Code>, synchronously, caching the result in{' '}
              <Code>require.cache</Code>. The <Term>ESM loader</Term> parses a file first, follows every{' '}
              <Code>import</Code> to build the whole graph, links the names, and only then runs it. Each loader keeps
              its own cache. On Node 26 they can call into each other both ways; the one place they still can’t meet
              is <Term>top-level await</Term>, because <Code>require</Code> has no way to wait.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="Which loader?">
                <Code>.mjs</Code> is always ESM, <Code>.cjs</Code> always CommonJS. A <Code>.js</Code> file follows{' '}
                <Code>"type"</Code> in the nearest <Code>package.json</Code>: <Code>"module"</Code> means ESM; missing
                or <Code>"commonjs"</Code> means CommonJS.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="ESM → CommonJS">
                <Code>import</Code> of a CommonJS file works. Its default export is <Code>module.exports</Code>, also
                listed under the name <Code>'module.exports'</Code>; other named exports are guessed by scanning the
                source text, so only plainly written ones appear.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="CommonJS → ESM">
                <Code>require()</Code> of an ES module runs its graph synchronously and returns the namespace object,
                unless the graph uses top-level await: then it throws <Code>ERR_REQUIRE_ASYNC_MODULE</Code>.{' '}
                <Code>import()</Code> always works and returns a promise.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Two copies">
                a package whose <Code>"exports"</Code> map sends <Code>require</Code> and <Code>import</Code> to
                different files can be loaded once by each loader, with two separate sets of state.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'The file extension and the nearest package.json "type" decide the loader, never the syntax inside the file.',
                "import x from a CommonJS file gives you module.exports. import * as ns adds 'module.exports' (the same object) and the names the static scan found.",
                'Names written as exports.x = …, or module.exports = { x, y } with plain identifiers, are detected. Anything computed at runtime is not.',
                'From CommonJS, require() of an ES module returns its namespace object, synchronously. If the module or anything it imports uses top-level await, it throws ERR_REQUIRE_ASYNC_MODULE; use await import() there.',
                'ESM has no require, module, exports, __filename or __dirname. Use import.meta.dirname, import.meta.filename, import.meta.url, or createRequire(import.meta.url).',
                'A package whose "exports" map sends require and import to different files exists twice if both are used.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="require(esm) gives the namespace, not the default">
                For a module with <Code>export default 'def'</Code> and <Code>export const x = 1</Code>,{' '}
                <Code>require()</Code> returns{' '}
                <Code>{"[Module: null prototype] { __esModule: true, default: 'def', x: 1 }"}</Code>: the default is at{' '}
                <Code>.default</Code>, and Node adds <Code>__esModule: true</Code>. An ES
                module can choose what <Code>require</Code> returns by exporting the name itself:{' '}
                <Code>{"export { fn as 'module.exports' }"}</Code> makes <Code>require()</Code> return{' '}
                <Code>fn</Code>.
              </Trap>
              <Trap title="Top-level await anywhere in the graph">
                The check covers the whole graph, not only the file you require: if <Code>a.mjs</Code> imports{' '}
                <Code>b.mjs</Code> and only <Code>b.mjs</Code> has an <Code>await</Code>,{' '}
                <Code>require('./a.mjs')</Code> still throws, and neither file runs. The message says “require() cannot
                be used on an ESM graph with top-level await. Use import() instead.” and names the flag{' '}
                <Code>--experimental-print-required-tla</Code> for finding the await. Before require(esm) existed (this
                lesson used to run on Node 26.15), every <Code>require()</Code> of an ES module threw{' '}
                <Code>ERR_REQUIRE_ESM</Code>, so a library that still supports old Node can’t lean on it.
              </Trap>
              <Trap title="A named import that isn’t there fails the whole graph">
                <Code>{"import { late } from './old.cjs'"}</Code> is checked at link time, before any code runs: it
                throws a <Code>SyntaxError</Code> (“Named export 'late' not found”) and nothing in the graph executes.
                Import the default and read the property instead.
              </Trap>
              <Trap title="The dual-package hazard is quiet">
                Two copies don’t crash. They hold two caches, two connection pools, two registries;{' '}
                <Code>instanceof</Code> fails across them. Ship one format (ESM only, now that <Code>require</Code> can
                load it), or put a <Code>"module-sync"</Code> condition first in the <Code>"exports"</Code> map pointing
                at the ESM file: Node 26 then hands that one file to both <Code>require</Code> and{' '}
                <Code>import</Code>, the counter goes 1 and 2, and both get the same namespace object.
              </Trap>
              <Trap title="The result of import() is not the default export">
                <Code>{"const m = await import('./x.mjs')"}</Code> gives the namespace object. A default export is at{' '}
                <Code>m.default</Code>, which is what the second quiz trips on.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="Two CommonJS files, same exports: which names does ESM see?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="Both get default and 'module.exports', which are the whole module.exports object. The other names come from scanning the source text, never from running it: module.exports = { x, y } is an object literal Node can read; make() could return anything, so b gets no x or y. b.default.x still works."
              />
              <Quiz
                question="import() from CommonJS: what prints?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="import() resolves with the module namespace object, not the default export. The function is at greet.default, so greet('Ana') throws a TypeError, which the catch prints."
              />
              <Quiz
                question="A .js file that uses exports, under type module: what happens on Node 26?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="The nearest package.json, lib/package.json, says type module, so util.js is an ES module, whatever syntax it contains. require() no longer refuses ES modules, so Node runs it as one, and an ES module has no exports. Node’s message points at lib/package.json and suggests renaming the file to util.cjs; dropping the type field also works."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
