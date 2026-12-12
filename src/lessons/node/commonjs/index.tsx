import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function CommonJsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="commonjs.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'running / handed out now' },
          { swatch: 'bg-macro', label: 'loading, exports partial' },
          { swatch: 'bg-micro', label: 'loaded' },
          { swatch: 'bg-muted', label: 'idle' },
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
              A CommonJS module is a function. Node reads the file, wraps its text in{' '}
              <Code>function (exports, require, module, __filename, __dirname)</Code>, and calls it once.{' '}
              <Code>require</Code> is a lookup in <Term>require.cache</Term> first and a function call only on a miss.
              What it hands back is always <Code>module.exports</Code>, whatever that points at when you ask.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="Module wrapper">
                why <Code>exports</Code>, <Code>require</Code> and <Code>__dirname</Code> look global but differ per
                file, and why top-level <Code>return</Code> and <Code>arguments</Code> work.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Loading">
                the module is in the cache but its body hasn't finished. Anyone who requires it now gets the exports
                object as it is so far.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Loaded">
                the body ran to the end. Every later <Code>require</Code> returns the same object without running
                anything.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'require resolves the path to an absolute filename; that filename is the cache key.',
                'On a miss, the new module goes into require.cache before its body runs. That is what makes cycles terminate.',
                'A module body runs once per process (per cache key). Later requires return the cached module.exports.',
                'exports starts as module.exports. Adding properties to either works; assigning to exports only moves a local variable.',
                'In a cycle, the module that comes back around gets the other one’s exports as they are at that moment.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Replacing module.exports breaks cycles">
                If a module in a cycle assigns <Code>module.exports = {'{…}'}</Code> after its requires, whoever got the
                early object keeps the old, empty one forever. Fill <Code>exports</Code> in place, or move the require
                below the assignment.
              </Trap>
              <Trap title="Destructuring a partial module freezes undefined">
                <Code>{'const { fn } = require(\'./a\')'}</Code> during a cycle copies <Code>undefined</Code> out now.
                Keep the object and read <Code>a.fn</Code> when you call it, by which time the module has finished.
              </Trap>
              <Trap title="The cache key is the resolved path">
                The same file reached through a symlink or a different <Code>node_modules</Code> copy is two modules
                with two states. Deleting <Code>require.cache[key]</Code> makes the next require run the body again,
                but objects others already hold stay as they were.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="exports and module.exports both change. What does main log?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="require returns module.exports. The second line of m.js replaces it with { b: 2 }; exports still points at the old object, so a: 1 and c: 3 land on an object nobody returns."
              />
              <Quiz
                question="Required twice: what prints?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The body runs once, so 'loading counter' prints once. The second require is a cache hit that returns the same object, already incremented."
              />
              <Quiz
                question="A cycle where both modules replace module.exports: what prints?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="When b requires a, a is still loading and its module.exports is the original empty object. a then replaces module.exports, but b holds the old one, so a.name stays undefined, even later. Node prints a warning on stderr for reading a missing property of a module in a cycle."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
