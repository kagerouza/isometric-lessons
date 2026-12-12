import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function LayoutThrashingLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="layout-thrashing.html"
        steps={steps}
        outputTitle="browser"
        legend={[
          { swatch: 'bg-stack', label: 'write: layout stale' },
          { swatch: 'bg-webapi', label: 'forced layout' },
          { swatch: 'bg-macro', label: 'stage run in the frame' },
          { swatch: 'bg-micro', label: 'read from clean layout' },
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
              The browser is lazy about layout on purpose. A style write does not move anything: it sets a{' '}
              <Term>stale</Term> flag and the real work waits for the next frame, where one layout pays for every
              change made since the last one. A <Term>layout read</Term> such as <Code>offsetWidth</Code>,{' '}
              <Code>getBoundingClientRect()</Code> or <Code>scrollTop</Code> breaks that deal: it needs a true answer
              now, so if layout is stale the browser runs it synchronously, inside your script. That is a{' '}
              <Term>forced layout</Term>. Alternate writes and reads in a loop and you pay one full layout per
              iteration: <Term>layout thrashing</Term>.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="Write">
                any change that can move boxes: <Code>style.width</Code>, a class toggle, inserting a node. Cheap on
                its own; it only marks layout stale.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Forced layout">
                a layout read while layout is stale. The trace lists each one with the script line that caused it.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Free read">
                a layout read while layout is clean. It returns the stored geometry and costs nothing extra.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Frame layout">
                the normal path: one layout just before paint, covering every write since the last layout.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'A write marks layout stale; it never runs layout by itself.',
                'A layout read runs layout synchronously only if something is stale. Reads on a clean layout are free.',
                'Stale is a flag, not a counter: any number of writes in a row cost one layout.',
                'Read everything you need first, then write everything. One batch, one layout.',
                'Across components, collect reads in one place and apply writes in requestAnimationFrame, so no write lands between someone else’s reads.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Read-then-write in a loop still thrashes">
                Each iteration reads before it writes, but the next iteration’s read follows this one’s write. Across
                the loop it is still write, read, write, read. Hoist the reads into their own loop.
              </Trap>
              <Trap title="Not every write makes layout stale">
                <Code>color</Code>, <Code>background</Code> and a new value for an existing <Code>transform</Code>{' '}
                need new style but not new geometry, so a read after them only recalculates style. Width, height, margins, fonts and content do
                make layout stale.
              </Trap>
              <Trap title="getComputedStyle is a read too">
                Asking for a colour only updates style. Asking for a geometry value such as <Code>width</Code> forces
                layout, exactly like <Code>offsetWidth</Code>.
              </Trap>
              <Trap title="What the trace shows">
                The sample runs with <Code>--trace</Code> in headless Edge. Everything between the two marks is
                synchronous, so the counts were identical on every run; a version that waited for a frame gave a
                different Layout count each time. The page’s first layout happens before <Code>mark('start')</Code>,
                so it is not counted.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.html"
                question="Each iteration reads first, then writes. How many forced layouts?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="The first read finds layout clean (the warm-up already laid the page out), so it is free. The second and third reads each follow the previous iteration’s write, and each forces a layout."
              />
              <Quiz
                filename="predict.html"
                question="The loop writes a colour, then reads offsetWidth. What is logged, and how many forced layouts?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="A colour change needs new style but cannot move any box, so layout never goes stale. Each read recalculates style and returns the stored width: 800 minus the two 8 px body margins."
              />
              <Quiz
                filename="predict.html"
                question="Both loops write a width and then call getComputedStyle. Which reads force a layout?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="color does not depend on geometry, so the first loop only recalculates style. width resolves to a used pixel value, which needs layout, so each read in the second loop forces one; the first of them also covers the first loop’s writes."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
