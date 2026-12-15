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
              <Code>import</Code> to build the whole graph, links the names, and only then runs it; it may wait on the
              way, so it is asynchronous. Each loader keeps its own cache. Every interop rule falls out of that.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="Which loader?">
                <Code>.mjs</Code> is always ESM, <Code>.cjs</Code> always CommonJS. A <Code>.js</Code> file follows{' '}
                <Code>"type"</Code> in the nearest <Code>package.json</Code>: <Code>"module"</Code> means ESM; missing
                or <Code>"commonjs"</Code> means CommonJS.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="ESM → CommonJS">
                <Code>import</Code> of a CommonJS file works. Its default export is <Code>module.exports</Code>; named
                exports are guessed by scanning the source text, so only plainly written ones appear.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="CommonJS → ESM">
                <Code>import()</Code> always works and returns a promise of the namespace object. On Node 20,{' '}
                <Code>require()</Code> of an ES module throws <Code>ERR_REQUIRE_ESM</Code>.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Two copies">
                a package that ships both builds can be loaded once by each loader, with two separate sets of state.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'The file extension and the nearest package.json "type" decide the loader, never the syntax inside the file.',
                'import x from a CommonJS file gives you module.exports. import * as ns adds the names the static scan found.',
                'Names written as exports.x = …, or module.exports = { x, y } with plain identifiers, are detected. Anything computed at runtime is not.',
                'From CommonJS, load ESM with await import(). On Node 20, require() of ESM throws ERR_REQUIRE_ESM.',
                'ESM has no require, module, exports, __filename or __dirname. Use import.meta.url, import.meta.dirname (Node 20.11+) or createRequire(import.meta.url).',
                'A package whose "exports" map sends require and import to different files exists twice if both are used.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="require(esm) depends on the Node version">
                This lesson runs Node 20.11, where <Code>require()</Code> of an ES module always throws. Node 22.12 turned
                on <Code>require(esm)</Code> by default (it was later backported to Node 20.19): it works when the ES
                module and everything it imports have no top-level <Code>await</Code>, and returns the namespace object.
                With top-level await it throws <Code>ERR_REQUIRE_ASYNC_MODULE</Code>. Don’t rely on it in a library
                that still supports older Node.
              </Trap>
              <Trap title="A named import that isn’t there fails the whole graph">
                <Code>{"import { late } from './old.cjs'"}</Code> is checked at link time, before any code runs: it
                throws a <Code>SyntaxError</Code> (“Named export 'late' not found”) and nothing in the graph executes.
                Import the default and read the property instead.
              </Trap>
              <Trap title="The dual-package hazard is quiet">
                Two copies don’t crash. They hold two caches, two connection pools, two registries;{' '}
                <Code>instanceof</Code> fails across them. Avoid it by shipping one format (ESM only, now that newer Node
                can require it), or by making one build a thin wrapper that re-exports the other, so there is one copy of
                the state.
              </Trap>
              <Trap title="The default of import() is not the module">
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
                explanation="Node finds named exports by scanning the source text, never by running it. module.exports = { x, y } is an object literal it can read. make() could return anything, so b only gets default; b.default.x still works."
              />
              <Quiz
                question="import() from CommonJS: what prints?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="import() resolves with the module namespace object, not the default export. The function is at greet.default, so greet('Ana') throws a TypeError, which the catch prints."
              />
              <Quiz
                question="A .js file that uses exports: what happens on Node 20?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="The extension is .js and the nearest package.json, lib/package.json, says type module, so util.js is an ES module, whatever syntax it contains. Node 20 refuses to require an ES module. Rename it to util.cjs or drop the type field."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
