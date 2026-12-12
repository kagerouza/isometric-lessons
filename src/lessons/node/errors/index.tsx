import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function ErrorsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="errors.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'running on the main thread' },
          { swatch: 'bg-macro', label: 'waiting' },
          { swatch: 'bg-micro', label: 'listener ran' },
          { swatch: 'bg-webapi', label: 'libuv / OS' },
          { swatch: 'border-2 border-webapi bg-transparent', label: 'carries an Error' },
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
              A <Code>throw</Code> travels down the call stack looking for a <Code>try</Code>. That only works while
              the code that threw and the <Code>try</Code> are on the same stack. Asynchronous work finishes later, on an
              empty stack, so Node gives errors two other roads: as a <Term>value</Term> passed to a callback or stored
              in a rejected promise, and, when nobody takes that value, as a <Term>process event</Term> that decides
              whether the process dies.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="Error-first callback">
                Node's callback APIs call you with <Code>(err, result)</Code>. A failure such as a missing file arrives as{' '}
                <Code>err</Code> with a <Code>code</Code> like <Code>'ENOENT'</Code>; nothing is thrown.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Rejected promise">
                the promise version of the same value. If no <Code>.catch</Code> or <Code>await</Code> is attached by the
                time the microtasks drain, it is unhandled.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="process listeners">
                <Code>unhandledRejection</Code> and <Code>uncaughtException</Code> are the last stop. With no listener,
                Node prints the error to stderr and exits with code 1.
              </KeyItem>
              <KeyItem swatch="bg-neutral" name="Exit code">
                0 means success. <Code>process.exitCode</Code> sets the code without stopping anything;{' '}
                <Code>process.exit(n)</Code> stops right away.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'try/catch only catches what throws while the try block is on the stack. It cannot reach into a callback that runs later.',
                'In an error-first callback, check err before anything else, and either handle it or pass it on. Throwing it from there makes it uncaught.',
                'await turns a rejection back into a throw, so try/catch works again inside an async function, around the await.',
                'Since Node 15, an unhandled rejection crashes the process with exit code 1, just like an uncaught exception.',
                "uncaughtException is a last resort: log, set process.exitCode = 1 or call process.exit(1), and let a supervisor restart you. The process state can't be trusted after it.",
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="A late .catch is too late">
                Node decides a rejection is unhandled right after the microtask queue drains. Attaching{' '}
                <Code>.catch</Code> inside a <Code>setTimeout</Code> or after another <Code>await</Code> on a different
                promise comes after that check, and by default the process is already gone.
              </Trap>
              <Trap title="Keeping a broken process alive">
                A <Code>uncaughtException</Code> listener stops the crash, and the process carries on with half-finished
                work: open handles, a request that never got a response, a lock never released. Use it to log and exit,
                not to continue.
              </Trap>
              <Trap title="exit listeners are synchronous">
                By the time <Code>'exit'</Code> fires, the loop is done. A <Code>setTimeout</Code>, a promise or an async
                write started there never completes. Flush logs before, not in, the exit listener.
              </Trap>
              <Trap title="--unhandled-rejections changes the default">
                <Code>node --unhandled-rejections=warn</Code> restores the old warning-only behaviour, and{' '}
                <Code>strict</Code> raises the rejection as an uncaught exception. Check the flag before trusting what a
                rejection does in someone else's deployment.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="try/catch around a timer: what happens?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="setTimeout only schedules the callback, so the try block finishes without an error and 'after' prints. When the timer fires, the throw happens on an empty stack. No listener is registered, so Node prints the stack trace and exits with 1."
              />
              <Quiz
                question="A .catch attached a moment later: does it save the process?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The check for unhandled rejections runs after the main script and its microtasks. At that point p still has no handler, so Node 15+ crashes before the timer gets a turn."
              />
              <Quiz
                question="An uncaughtException listener: what prints, and with which exit code?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="The throw ends the main script, so 'unreachable?' never prints. The listener catches it and nothing sets an exit code, so the process keeps running: the timer fires, and the exit code is 0 even though an exception escaped."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
