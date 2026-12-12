import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function FrameLifecycleLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="frame-lifecycle.html"
        steps={steps}
        outputTitle="browser"
        legend={[
          { swatch: 'bg-stack', label: 'running now' },
          { swatch: 'bg-macro', label: 'queued · frame stage' },
          { swatch: 'bg-micro', label: 'done this frame' },
          { swatch: 'bg-neutral', label: 'waits for the next frame' },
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
              The main thread alternates between running <Term>tasks</Term> (scripts, events, timers) and, when a new
              frame is due, a fixed <Term>rendering</Term> sequence: <Code>requestAnimationFrame</Code> callbacks, style, layout,
              ResizeObserver, paint, then hand-off to the compositor. Rendering never interrupts a task, and a task
              never runs in the middle of rendering. After every callback of either kind, the{' '}
              <Term>microtask</Term> queue drains. At 60 Hz the browser aims for a frame every 16.7 ms; whatever your
              callbacks take comes out of that budget.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="Running">
                one callback at a time on the main thread: the script, a timer, a rAF callback, an observer.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Queued">
                tasks wait for the current task and any due frame; microtasks wait only for the current callback to
                return; rAF callbacks wait for the next frame.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Done this frame">
                stages that ran once for all the changes made since the last frame.
              </KeyItem>
              <KeyItem swatch="bg-neutral" name="Next frame">
                a rAF requested from inside a rAF callback. The current frame’s list is fixed when it starts.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'In one frame: rAF callbacks, then style and layout, then ResizeObserver, then paint and composite.',
                'Microtasks run after each callback, so a promise in rAF 1 settles before rAF 2 starts.',
                'All rAF callbacks in one frame get the same timestamp: the frame’s start time.',
                'A rAF requested during a rAF callback runs in the next frame, never the current one.',
                'A setTimeout queued during rendering is a task: it runs after the frame, never inside it.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="setTimeout(0) vs rAF from a script: no fixed order">
                Called side by side from a script, which fires first depends on how soon the next frame is due.
                Headless Edge printed the timeout first in all 10 runs, but in a real tab with a frame about to
                start, rAF can win. Never rely on that order.
              </Trap>
              <Trap title="Reading layout in rAF can still force it">
                rAF runs before layout, so a write followed by a read inside the same callback forces a layout
                there and then. Read first, or read in ResizeObserver or the next frame.
              </Trap>
              <Trap title="Hidden tabs get no frames">
                Background tabs stop calling rAF entirely and throttle timers. Animation driven by rAF pauses;
                logic that must keep running should not live in it.
              </Trap>
              <Trap title="What the console shows">
                Every ordering shown held in ten runs in headless Edge. Real timestamps vary (the first frames after
                load came hundreds of ms apart there), so the sample logs whether two rAF callbacks got the same
                timestamp instead of printing a delta. 16.7 ms is the 60 Hz budget, not a measurement.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.html"
                question="A requests a timer and a rAF; B was requested next to A. In what order do the logs appear?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="A and B are on the same frame’s rAF list. The timer and C are queued during A: the timer is a task and runs right after the frame; C is on the next frame’s list, which is about 16.7 ms away."
              />
              <Quiz
                filename="predict.html"
                question="Inside rAF: write, read, write. What is logged, and how many forced layouts does the trace list?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="rAF runs before the frame’s layout, so reading offsetWidth right after a write forces one there and then. The second write is laid out by the frame itself, so the read in the next frame is free."
              />
              <Quiz
                filename="predict.html"
                question="rAF 1 awaits before its second log. Where does that log land?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="await null schedules the rest of rAF 1 as a microtask, and microtasks drain as soon as the callback returns, before rAF 2. ResizeObserver runs only after layout, which comes after every rAF callback."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
