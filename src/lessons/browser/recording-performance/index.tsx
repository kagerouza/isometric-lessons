import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function RecordingPerformanceLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="recording-performance.js"
        steps={steps}
        outputTitle="browser"
        legend={[
          { swatch: 'bg-stack', label: 'in play now' },
          { swatch: 'bg-macro', label: 'code or a track at rest' },
          { swatch: 'bg-micro', label: 'the fix, a clean recording' },
          { swatch: 'bg-webapi', label: 'a long task, forced layout, a shift' },
          { swatch: 'bg-neutral', label: 'not in this recording' },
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
              The <Term>Performance</Term> panel records what the browser did, millisecond by millisecond, while you
              used the page. Most of what users call “slow” shows up in three places: a <Term>long task</Term> on the
              main thread, <Term>forced layouts</Term> inside your own code, and <Term>layout shifts</Term> that moved
              content under the user’s finger. A good recording is short and covers one action, so each of those has
              a cause you can click.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="Main track">
                one bar per task. Tasks over 50 ms get a red corner: during them the page can’t paint or respond.
                Click one and Bottom-up lists the functions that took the time.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Layout events">
                purple bars inside a task. One with a red corner and “Forced reflow” in Summary was caused by your
                code reading geometry after a write; the Summary links to the line.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Layout shifts">
                a track of its own (or the Experience track in older versions). Each shift outlines the nodes that
                moved and adds its score to CLS.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Summary">
                the time in the selected range split into scripting, rendering and painting: the first clue to which
                of the three problems you have.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="Reading a recording">
            <p>
              Record, do the action, stop. Drag over the part of the timeline around the click to zoom in, then read
              top to bottom: the Interactions track shows the click, the Main track below it the task it started.
              If that task has a red corner, select it and open <Term>Bottom-up</Term> to see which function owns
              the time; how to read that tree is in the Debugging course’s{' '}
              <LessonLink course="debug" slug="cpu-profiles">
                CPU profiles
              </LessonLink>{' '}
              and{' '}
              <LessonLink course="debug" slug="long-tasks">
                long tasks
              </LessonLink>{' '}
              lessons. Many short purple Layout bars inside one task mean a read/write loop; why that happens is in
              the CSS course’s{' '}
              <LessonLink course="css" slug="layout-thrashing">
                layout thrashing
              </LessonLink>{' '}
              lesson. For shifts, record a reload (the circular-arrow button records from navigation) and read the
              Layout shifts track; CLS and the other metrics are explained in{' '}
              <LessonLink course="web" slug="web-vitals">
                Web vitals
              </LessonLink>
              .
            </p>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Record one action at a time, a few seconds long, and zoom into the part around it before reading anything.',
                'Turn on 4× CPU throttling in the panel’s settings: your laptop hides long tasks a mid-range phone will feel.',
                'Read the red corners first: long tasks in Main, forced reflows in Layout.',
                'A forced layout points at a line that reads geometry after a write; read once before the loop.',
                'Record shifts from a reload, and fix them by reserving space (min-height, aspect-ratio, width and height on images).',
                'Record in a guest or incognito window so extensions don’t add their own tasks.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Splitting work only helps if every piece is short">
                Quiz 1 splits 200 ms into eight 25 ms chunks with <Code>setTimeout</Code> and the long task is gone:
                between chunks the browser can paint and handle input. Two 100 ms chunks would still be two long tasks.
              </Trap>
              <Trap title="A shift right after a click doesn’t count">
                Shifts within 500 ms of a click, tap or key press are expected (the user asked for the change) and
                are left out of CLS, so quiz 2 records zero. The same banner arriving on a timer after load counts. A
                low CLS in your recording doesn’t mean late content never moves the page.
              </Trap>
              <Trap title="getBoundingClientRect forces layout too">
                Every geometry read (offsetWidth, getBoundingClientRect, scrollTop, getComputedStyle for layout
                values) needs a fresh layout after a write. Swapping one for another, as quiz 3 does, changes
                nothing; the recording still shows 40+ layouts.
              </Trap>
              <Trap title="What the console shows">
                The sample is a small site served on localhost:5300 and opened in headless Edge.{' '}
                <Code>page.perf()</Code> wraps the action in <Code>Tracing.start</Code> and <Code>Tracing.end</Code>{' '}
                with the <Code>devtools.timeline</Code> categories the panel records, then counts trace events:{' '}
                <Code>RunTask</Code> over 50 ms on the main thread, <Code>Layout</Code>, and <Code>LayoutShift</Code>{' '}
                without recent input. Times are bucketed and layout counts printed as “few” or “40+” because they
                vary by one or two between runs.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="The handler now does the same 200 ms of work as eight 25 ms chunks, each in its own setTimeout. What does the recording show?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="Each chunk is its own task, and none is over 50 ms, so no task gets a red corner. The total work is the same, but between chunks the browser can paint and answer input."
              />
              <Quiz
                filename="predict.js"
                question="The banner is inserted by a click on Show offers. How many layout shifts does the recording count?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The content still moves, but the shift comes right after the user’s click, so it’s marked as having recent input and left out of CLS. Users expect a page to change when they click."
              />
              <Quiz
                filename="predict.js"
                question="Would you approve this PR? It says switching to getBoundingClientRect() stops the forced layouts."
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="No. getBoundingClientRect() still needs up-to-date geometry, and the loop still writes a width before every read, so the recording shows 40+ layouts. Read the width once, before the loop."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
