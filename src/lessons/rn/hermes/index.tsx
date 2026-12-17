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
          { swatch: 'bg-macro', label: 'a tool, source or output at rest' },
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
              without parsing or compiling JavaScript. Before that, <Term>Metro runs every file through Babel</Term>,
              and @react-native/babel-preset rewrites some syntax. The two don’t line up exactly: the preset rewrites
              things this hermesc already compiles, and lets through things it refuses.
            </p>
            <KeyList>
              <KeyItem swatch="bg-micro" name="Compiles as written">
                private <Code>#fields</Code> (the preset keeps the <Code>#</Code>), async arrow functions (the preset
                still turns them into <Code>function*</Code>).
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Refused, rewritten by the preset">
                async generators (<Code>async function*</Code>): hermesc says “async generators are unsupported”;
                after Babel it compiles.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Refused, passed through">
                the regex <Code>v</Code> flag: Babel leaves it as is, and hermesc fails with “Invalid regular
                expression: Invalid flags”.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Refused by everything">
                <Code>with</Code>: hermesc doesn’t support it and Babel rejects it in strict mode.
              </KeyItem>
            </KeyList>
            <p>
              Hermes keeps catching up. Older Hermes versions refused private fields and the preset rewrote them; the
              one in React Native 0.89 compiles them, and the preset now leaves them alone. A list of what Hermes
              refuses goes stale with every upgrade: check against the hermesc your version ships.
            </p>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Keep @react-native/babel-preset in babel.config.js; it still rewrites syntax Hermes refuses, such as async generators.',
                'Babel passing is not hermesc passing: the preset lets some syntax through that hermesc refuses (the regex v flag).',
                'Build the release bundle in CI, so syntax Hermes refuses fails a pull request, not a release.',
                'Any JavaScript that reaches Hermes without Metro (an injected script, a hand-built bundle) must already be plain enough for hermesc.',
                'After a React Native upgrade, re-check what you worked around: the new hermesc may compile it.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="“Hermes runs modern JS now”">
                More of it than before, not all. Static and <Code>#</Code> fields compile as written (quiz 2), but add an
                <Code>async *pages()</Code> method and hermesc refuses the whole file (quiz 1).
              </Trap>
              <Trap title="Babel is not a syntax check for Hermes">
                The preset only rewrites what its plugins know. A <Code>/…/v</Code> regex comes out unchanged and
                fails at hermesc (quiz 3).
              </Trap>
              <Trap title="What the console shows">
                hermesc is the real compiler from the hermes-compiler package React Native 0.89 uses (the Windows build
                here; macOS and Linux ship their own). It only compiles: there is no Hermes VM in this sample, so
                nothing runs on Hermes. The Babel output comes from the real @react-native/babel-preset with its
                default Hermes profile.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.jsx"
                question="Would you approve this pull request? It skips Babel in release builds and hands hermesc the code as written, because “Hermes runs modern JS”. What does hermesc say about Feed?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. The static field and the #page field are fine for this hermesc, but the async generator method isn’t. Through Metro the preset rewrites it and the file compiles; without Babel the release build fails. Keep the preset."
              />
              <Quiz
                filename="predict.jsx"
                question="Three lines compiled directly with hermesc, no Babel. Which ones compile?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The static private field and the async arrow compile as written; the async generator is refused. Through Metro, the preset rewrites the generator and all three work."
              />
              <Quiz
                filename="predict.jsx"
                question="A regex with the v flag goes through the preset, then hermesc. Is the /v still there, and does it compile?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="The preset leaves the regex untouched, and hermesc refuses the flag. Babel running cleanly says nothing about whether Hermes will compile the result."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
