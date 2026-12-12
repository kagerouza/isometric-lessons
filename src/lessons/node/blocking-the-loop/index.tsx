import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function BlockingTheLoopLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="blocking-the-loop.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'running on the main thread' },
          { swatch: 'bg-macro', label: 'waiting' },
          { swatch: 'bg-micro', label: 'timer delivered' },
          { swatch: 'bg-webapi', label: 'libuv / OS work' },
          { swatch: 'bg-neutral', label: 'finished work' },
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
              The event loop only moves between callbacks. While one callback runs, the loop is stuck inside it: no timer
              fires, no I/O callback runs, no new connection is accepted. Every callback is a stretch of time that
              nothing else can use, so the longest synchronous stretch sets the worst delay for everything else. That
              is what <Term>blocking the loop</Term> means.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="Synchronous work">
                a callback, or the main script, running on the main thread. It owns the thread until it returns.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Waiting work">
                timers that are due and I/O callbacks whose data has arrived. libuv has done its part; they need the
                main thread.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Delivered">
                the callback finally ran. The gap between "due" and "delivered" is the delay your users feel.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'A running function is never interrupted. The loop waits for it to return.',
                'Every due timer and every finished I/O callback waits for the current callback to finish.',
                'The worst extra delay anything sees equals the longest piece of synchronous work.',
                <>
                  Splitting the work with <Code>setImmediate</Code> ends each slice with a lap of the loop: timers, I/O and
                  new requests get a turn before the next slice.
                </>,
                <>
                  <Code>process.nextTick</Code>, promises and <Code>async</Code> do not split work: they drain before the
                  loop moves.
                </>,
                'Work that is too big to slice belongs on another thread: a worker thread or a child process.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Timings in this lesson are approximate">
                Real runs print 501 ms, 504 ms, 1006 ms and so on; the exact numbers change every run and on every
                machine. The console above shows rounded values with a <Code>~</Code>. The order of the lines was the
                same in every run.
              </Trap>
              <Trap title="async does not mean non-blocking">
                An <Code>async</Code> function runs synchronously up to its first <Code>await</Code>. A CPU loop inside it
                blocks just as hard, and the caller does not get control back until the loop is done. The third quiz
                shows it.
              </Trap>
              <Trap title="Hidden blockers">
                <Code>JSON.parse</Code> on a large body, a regular expression that backtracks,{' '}
                <Code>fs.readFileSync</Code>, <Code>crypto.pbkdf2Sync</Code>, sorting a huge array: each is one synchronous call. On a server, every
                other request waits for it.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="An interval every 10 ms during a 300 ms block: how many ticks?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="Missed intervals do not pile up. When the loop starts, timers finds the interval due once, runs it once and reschedules it 10 ms ahead. Then check runs the immediate and clears it."
              />
              <Quiz
                question="Slicing with nextTick instead of setImmediate: is the timer late?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The nextTick queue drains before the loop may move, so the five slices run back to back, 250 ms in one go. The timer waits for all of them. setImmediate would let it in after the first slice."
              />
              <Quiz
                question="CPU work in an async function: what order?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="Calling heavy() runs its body at once, including the 200 ms loop; async only wraps the return value in a promise. So after call prints after the loop, the promise callback runs next as a microtask, and the timer runs last."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
