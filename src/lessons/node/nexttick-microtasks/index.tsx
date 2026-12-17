import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function NextTickMicrotasksLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="nexttick-microtasks.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'running on the main thread' },
          { swatch: 'bg-macro', label: 'waiting in a phase' },
          { swatch: 'bg-micro', label: 'nextTick / microtask' },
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
              The loop phases are not the whole story. Two more queues cut in line, and they are checked after{' '}
              <Term>every</Term> callback: after the main script, after each timer, after each I/O callback, after each
              immediate. The loop cannot move to the next callback, let alone the next phase, until both are empty.
            </p>
            <KeyList>
              <KeyItem swatch="bg-micro" name="nextTick queue">
                <Code>process.nextTick(fn)</Code>. Owned by Node. Drained first, completely, including ticks added while
                draining.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Microtask queue">
                <Code>.then</Code> / <Code>await</Code> continuations and <Code>queueMicrotask</Code>. Owned by V8.
                Drained second; once V8 starts, it runs every microtask before it gives control back.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Phases">
                timers, poll, check and the rest, as in the previous lesson. One callback at a time, with a full drain
                in between.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules, in order">
            <Rules
              items={[
                'A callback (or the main script) runs to the end.',
                'Node runs the nextTick queue until it is empty.',
                'V8 runs the microtask queue until it is empty. A tick queued here waits for the end of this drain.',
                'If either queue got new items, go back to rule 2.',
                'Only then does the loop take the next callback: the next one in the same phase, or the first one in the next phase.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="A recursive nextTick starves the loop">
                The nextTick queue is drained until it is empty, so a tick that queues another tick never lets it empty.
                No timer, no I/O callback, no incoming request runs, and nothing warns you. A promise chain that keeps
                queueing promises does the same. To give the loop a turn between pieces of work, use{' '}
                <Code>setImmediate</Code>.
              </Trap>
              <Trap title="Node 10 and older drained per phase">
                Before Node 11, the queues were drained only between phases, so two due timers ran back to back and
                their ticks and promises ran after both. Since Node 11 they drain after each callback, which matches
                browsers. Old blog posts still show the old order.
              </Trap>
              <Trap title="After a top-level await, promises go first">
                An ES module that uses top-level <Code>await</Code> (or imports one that does) resumes inside V8’s own
                microtask processing. When its body ends, V8 keeps draining promises before Node gets to its nextTick queue,
                so <Code>then</Code> prints before <Code>tick</Code>. Without an <Code>await</Code>, Node 26 runs a module
                like a CommonJS file: <Code>tick</Code> first. The third quiz shows it.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="A tick that queues a tick: what does the timer see?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="The timer is due after 1 ms, but the nextTick queue keeps refilling, and Node will not leave it until it is empty. All 100,000 ticks run first. Without the limit the timer would never run."
              />
              <Quiz
                question="Ticks inside promises, promises inside ticks: what order?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="F is synchronous. The tick queue drains first: A, which queues B (microtask) and C (tick); C runs in the same drain. Then V8 drains microtasks: D (queued first), then B. D queued E, so Node goes back to the ticks: E."
              />
              <Quiz
                question="The same three lines in an ES module (order.mjs), after a top-level await: what order?"
                code={quizzes[2].code}
                filename={quizzes[2].filename}
                answer={quizzes[2].answer}
                explanation="After the await, the rest of the module body runs as part of V8’s microtask processing. When it ends, V8 carries on with its own queue, so then runs before Node can drain the nextTick queue. Without the await line (or in a CommonJS .js file) the same code prints sync, tick, then."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
