import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function HermesLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="hermes.jsx"
        steps={steps}
        outputTitle="react-native"
        legend={[
          { swatch: 'bg-stack', label: 'running now' },
          { swatch: 'bg-macro', label: 'a tool or source at rest' },
          { swatch: 'bg-micro', label: 'compiled / rewritten' },
          { swatch: 'bg-webapi', label: 'refused' },
          { swatch: 'bg-neutral', label: 'idle' },
        ]}
        az={{ steps: az.steps, legend: az.legend }}
        renderScene={(step) => <Scene step={step} />}
      />

      {lang === 'az' ? (
        <az.ArticleAz />
      ) : (
        <Article>
          <Section title="The mental model">
            <p>
              Hermes is the JavaScript engine React Native uses by default. It is built for phones:{' '}
              <Term>a release build compiles your bundle to Hermes bytecode ahead of time</Term>, so the app starts
              without parsing or compiling JavaScript. The compiler, hermesc, doesn’t accept every piece of modern
              syntax, so <Term>Metro runs Babel first</Term>, and @react-native/babel-preset rewrites what Hermes can’t
              compile into code it can.
            </p>
            <KeyList>
              <KeyItem swatch="bg-micro" name="Compiles as written">
                optional chaining, <Code>??</Code>, destructuring and rest, <Code>for…of</Code>, generators,{' '}
                <Code>async function</Code> declarations.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Refused by this hermesc">
                private <Code>#fields</Code>, async arrow functions, and <Code>class</Code> syntax itself. The preset
                rewrites all of them.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Refused by everything">
                <Code>with</Code>: Hermes doesn’t compile it and Babel rejects it in strict mode.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Keep @react-native/babel-preset in babel.config.js; don’t trim it to “just what Hermes needs”.',
                'Any JavaScript that reaches Hermes without Metro (an injected script, a hand-built bundle) must already be plain enough for hermesc.',
                'Build the release bundle in CI, so syntax Hermes refuses fails a pull request, not a release.',
                'Read a hermesc error by its first line: it names the construct and the line and column it stopped at.',
                'Don’t assume a feature works because Node or a browser runs it; Hermes is a separate engine.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="“Hermes supports modern JS”">
                Mostly, not entirely. Drop the preset and even a plain class with a static field fails to compile (quiz
                1).
              </Trap>
              <Trap title="Async: arrows vs declarations">
                <Code>async function f()</Code> compiles as written, <Code>async () =&gt; …</Code> doesn’t (quiz 2).
                With the preset both work, which is why you rarely notice.
              </Trap>
              <Trap title="What the console shows">
                hermesc is the real compiler from react-native/sdks (the Windows build here; macOS and Linux ship their
                own). It only compiles: there is no Hermes VM in this sample, so nothing runs on Hermes. The Babel
                output comes from the real @react-native/babel-preset. A later Hermes version may accept more, so check
                with the hermesc your React Native version ships.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.jsx"
                question="Would you approve this pull request? It skips Babel in release builds and hands hermesc the code as written, because “Hermes runs modern JS”. What does hermesc say about Cart?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. This hermesc refuses the class with its static field as written (“invalid statement encountered.”), and private fields and async arrows would fail the same way. Babel is what makes that code compile; keep the preset."
              />
              <Quiz
                filename="predict.jsx"
                question="Three lines compiled directly with hermesc, no Babel. Which ones compile?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Optional chaining and the async function declaration compile; the async arrow is refused. Through Metro, Babel rewrites the arrow and all three work."
              />
              <Quiz
                filename="predict.jsx"
                question="A class with a private #code goes through the preset, then hermesc. Is any # left, and does it compile?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="No # is left and it compiles: the preset rewrote the private field into helper calls Hermes accepts."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
