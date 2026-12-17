import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function LostErrorsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="lost-errors.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'thrown or handled now' },
          { swatch: 'bg-macro', label: 'an Error, still intact' },
          { swatch: 'bg-micro', label: 'reaches the handler intact' },
          { swatch: 'bg-webapi', label: 'arrives with the useful part missing' },
          { swatch: 'bg-neutral', label: 'dropped or never reported' },
          { swatch: 'border-2 border-webapi bg-transparent', label: 'handler left guessing' },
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
              An <Term>Error</Term> object is evidence: a type, a message, and a <Term>stack</Term> recorded the moment
              it was created. Every place an error passes through (a <Code>throw</Code>, a <Code>catch</Code>, a
              promise) can keep that evidence or throw it away. When a bug report says only “load failed”, some code
              on the way decided the reason didn’t matter.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="Throwing a non-Error">
                strings and plain objects have no stack. The handler can’t tell where they came from.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Wrapping without cause">
                a new error replaces the old one. Its stack points at the catch block, and the original message and
                stack are garbage.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Wrapping with cause">
                <Code>{'new Error(msg, { cause: err })'}</Code> keeps the original inside. Node and browsers print the
                chain.
              </KeyItem>
              <KeyItem swatch="bg-neutral" name="Swallowed promises">
                <Code>{'.catch(() => {})'}</Code>, a <Code>forEach</Code> with an async callback, or a promise nobody
                awaits: the rejection goes nowhere, or turns up later as an unhandled rejection far from the cause.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Throw Error objects (or subclasses), never strings or plain objects.',
                'When you catch and rethrow, pass the caught error as { cause }. Keep your message about what failed.',
                'A catch block must do one of three things: handle the error, rethrow it, or log it with its stack.',
                'Every promise is awaited, returned, or given a .catch that does real work.',
                'Keep a process-level unhandledRejection / uncaughtException log, but treat each entry as a bug to fix.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Logging only err.message">
                <Code>console.error(err.message)</Code> prints the one line that is often the least useful. Log the
                error itself, so the stack and the cause chain come with it.
              </Trap>
              <Trap title="forEach doesn’t wait">
                <Code>forEach</Code> ignores the promises its callback returns, so a surrounding{' '}
                <Code>try/catch</Code> never sees their rejections. Use <Code>for…of</Code> with <Code>await</Code>,
                or <Code>Promise.all</Code>.
              </Trap>
              <Trap title="A crash is better than silence">
                Since Node 15, an unhandled rejection crashes the process. A listener that only logs makes the
                process keep running in an unknown state. Log, then exit, and let your supervisor restart it.
              </Trap>
              <Trap title="What the console shows">
                The sample prints only the first frame or the message, so the output does not depend on your path.
                Run it with Node 26.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Each forEach callback throws. Does the catch see them? What is printed?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="forEach calls each async callback and ignores the promise it returns, so the try block finishes without an error. Both rejections are unhandled and reported later. With for…of and await, the catch would get 'bad 1'."
              />
              <Quiz
                filename="predict.js"
                question="Would you approve parsePrice? What does the handler learn when the price is a string?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The JSON is valid; the real error is a TypeError: toFixed is not a function, because price is a string. The rethrow drops it and blames the input instead. Don't approve it: pass { cause: err }, and say what failed, not what you guess."
              />
              <Quiz
                filename="predict.js"
                question="The code throws an object with code and message. What do the three lines print?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="A plain object is not an Error: it has no stack, and turning it into a string gives [object Object] because it has no useful toString. Throw an Error and set code on it if callers need one."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
