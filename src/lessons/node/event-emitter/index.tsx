import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function EventEmitterLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="event-emitter.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'running now' },
          { swatch: 'bg-macro', label: 'next in this emit' },
          { swatch: 'bg-micro', label: 'called in this emit' },
          { swatch: 'bg-muted', label: 'registered, idle' },
          { swatch: 'bg-webapi', label: 'thrown error' },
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
              An EventEmitter is a plain object holding a map from event names to arrays of functions.{' '}
              <Code>on</Code> pushes, <Code>prependListener</Code> unshifts, <Code>off</Code> splices. And{' '}
              <Term>emit</Term> is a for loop: copy the array, call each function with the arguments, return. Nothing
              is queued, nothing waits for the event loop.
            </p>
            <KeyList>
              <KeyItem swatch="bg-muted" name="The live array">
                <Code>_events[name]</Code>. Registering and removing listeners edit it. It stores a lone listener as a
                bare function and only becomes an array at two.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="emit's copy">
                a snapshot taken when emit starts. Whoever is in it gets called, even if removed meanwhile; whoever is
                added meanwhile waits for the next emit.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="The listener running now">
                called directly by emit, on the same call stack as your <Code>emit()</Code> line.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'emit is synchronous: every listener finishes before the line after emit runs.',
                'Listeners run in array order: prepended ones first, then in the order they were added.',
                'emit loops over a copy, so adding or removing listeners during an emit only affects later emits.',
                'once stores a wrapper that removes itself before calling your function.',
                "emit('error') with no 'error' listener throws the error (or an ERR_UNHANDLED_ERROR wrapping a non-Error).",
                'emit returns true if the event had listeners, false otherwise.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Events are not async">
                A slow listener blocks <Code>emit</Code> and everything after it. A throw in a listener propagates out
                of <Code>emit</Code> into the emitter's caller, and the remaining listeners are skipped. Use{' '}
                <Code>setImmediate</Code> inside the listener if the work can wait.
              </Trap>
              <Trap title="An unhandled 'error' crashes the process">
                Streams, sockets and servers are EventEmitters that emit <Code>'error'</Code>. Forget the listener and
                the throw happens inside Node's own callback, where no try/catch of yours can reach it.
              </Trap>
              <Trap title="Nobody awaits an async listener">
                An <Code>async</Code> listener returns a promise that emit ignores. A rejection becomes an unhandled
                rejection, not an <Code>'error'</Code> event, unless you opt in with{' '}
                <Code>{'{ captureRejections: true }'}</Code>.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="What does emit return?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="The listener runs inside emit, so it prints before the log line that wraps the call finishes. emit returns true when it found listeners and false for an event nobody registered."
              />
              <Quiz
                question="A listener removes the next one mid-emit. What prints?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The first emit loops over a copy taken before off ran, so b still gets its call. The second emit copies the updated array, which no longer holds b."
              />
              <Quiz
                question="A once listener for 'error', then two errors. What prints?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="once removes itself before handling the first error. The second emit finds no 'error' listener, so it throws the Error it was given, and the try/catch sees it synchronously."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
