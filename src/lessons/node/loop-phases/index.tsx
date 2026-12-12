import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function LoopPhasesLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="loop-phases.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'running on the main thread' },
          { swatch: 'bg-macro', label: 'waiting in a phase' },
          { swatch: 'bg-webapi', label: 'libuv / OS work' },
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
              Node's <Term>event loop</Term> is libuv's loop. It goes round in laps, and every lap visits the same
              phases in the same order. Each phase has its own queue of callbacks. When the loop reaches a phase, it
              runs the callbacks that are ready there, one at a time on the main thread, then moves on. So the question
              "which runs first?" is really "which phase is each callback in, and where is the loop now?"
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="Main thread">
                runs your JavaScript, one callback at a time. Your script runs here first, before the loop starts.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Phases">
                <Code>timers</Code> (due <Code>setTimeout</Code> and <Code>setInterval</Code> callbacks),{' '}
                <Code>pending</Code> (a few system callbacks deferred from the last lap, such as some TCP errors),{' '}
                <Code>poll</Code> (I/O callbacks: files, sockets), <Code>check</Code> (<Code>setImmediate</Code>) and{' '}
                <Code>close</Code> (close callbacks, such as a destroyed socket's).
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="libuv and the OS">
                do the waiting. File work runs on libuv's threadpool; sockets are watched by the kernel. When work
                finishes, its callback is queued in the matching phase.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules, in order">
            <Rules
              items={[
                'The main script runs to the end before the loop starts its first lap.',
                <>
                  Every lap visits <Code>timers</Code> → <Code>pending</Code> → <Code>poll</Code> → <Code>check</Code> →{' '}
                  <Code>close</Code>, always in that order.
                </>,
                <>
                  <Code>timers</Code> runs only timers whose delay has passed. <Code>setTimeout(fn, 0)</Code> means 1 ms.
                </>,
                <>
                  <Code>poll</Code> runs finished I/O callbacks. If no immediates are queued and no timer is due, the loop
                  waits here for I/O, up to the next timer.
                </>,
                <>
                  <Code>check</Code> runs right after <Code>poll</Code>, so an immediate queued from an I/O callback
                  always beats a timer queued in the same callback.
                </>,
                'When no timers, open handles or I/O requests are left, the loop stops and the process exits.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="setTimeout(0) vs setImmediate in the main module">
                Called from the main script, their order is a race. If at least 1 ms has passed by the time the loop
                reaches <Code>timers</Code>, the timeout runs first; if startup was quick, the loop passes{' '}
                <Code>timers</Code> with nothing due and the immediate wins. In 60 runs of the first quiz below, the
                timeout came first 37 times and the immediate 23 times. Inside an I/O callback there is no race.
              </Trap>
              <Trap title="The names are the wrong way round">
                <Code>setImmediate</Code> waits for the <Code>check</Code> phase, and <Code>process.nextTick</Code>{' '}
                runs before the loop moves at all. Neither name describes what it does; the next lesson shows where
                nextTick really fits.
              </Trap>
              <Trap title="A delay is a minimum">
                A timer runs at the first <Code>timers</Code> phase after it is due. If a callback in <Code>poll</Code>{' '}
                runs for 200 ms, every due timer waits 200 ms more. timeout 2 above waited a whole lap.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="In the main module: which prints first?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="It depends on whether 1 ms has passed when the loop first reaches timers. That depends on how fast the process started, so the order changes between runs. Wrap both in an I/O callback, or use only one of them, if order matters."
              />
              <Quiz
                question="Immediates on both sides of an I/O callback: what order?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="D runs in check on the first lap, long before the file is read. In the readFile callback (poll), B and C go to check and A to timers. check comes next, so B then C; A waits for the next lap's timers phase."
              />
              <Quiz
                question="A 1 ms timer and a 0 ms timer: what order?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="Node turns a delay of 0 into 1 ms. Both timers then have the same delay and the same start time, so they run in the order they were created."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
