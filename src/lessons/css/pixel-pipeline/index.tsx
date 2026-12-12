import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function PixelPipelineLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="pixel-pipeline.html"
        steps={steps}
        outputTitle="browser"
        legend={[
          { swatch: 'bg-stack', label: 'stage or box in focus' },
          { swatch: 'bg-macro', label: 'stage runs' },
          { swatch: 'bg-webapi', label: 'layout / paint work' },
          { swatch: 'bg-micro', label: 'stage skipped' },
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
              The browser turns your page into pixels in a fixed order: <Term>parse</Term>, <Term>style</Term>,{' '}
              <Term>layout</Term>, <Term>paint</Term>, <Term>composite</Term>. Each stage feeds the next. When
              something changes, the browser does not start over: it re-enters at the first stage the change
              affects and runs every stage after it, at the next frame. So the cost of a style change is decided by
              which stage it enters at.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="Geometry: layout + paint">
                <Code>width</Code>, <Code>height</Code>, <Code>margin</Code>, <Code>padding</Code>,{' '}
                <Code>top</Code>/<Code>left</Code>, <Code>font-size</Code>, adding or removing elements. Other
                boxes may move, so layout runs, then everything it moved is painted again.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Looks: paint only">
                <Code>color</Code>, <Code>background</Code>, <Code>box-shadow</Code>, <Code>outline</Code>. No box
                moves, so layout is skipped, but the pixels have to be drawn again.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Layers: composite only">
                <Code>transform</Code> and <Code>opacity</Code> on an element that already has a transform (or opacity, or
                will-change). The compositor moves or fades what is already painted; no layout, no paint.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'A change runs its own stage and every stage after it, never the ones before.',
                'Style recalculation runs for every style change; it is the cheap step that decides which stages come next.',
                'Writes are batched: the work happens once at the next frame, not once per write, unless a script reads layout in between (see Layout thrashing).',
                'transform and opacity skip layout and paint when the element already has a transform, an opacity below 1 or a matching will-change; the first change from none can still paint.',
                'Measure, don’t guess: the DevTools Performance panel shows Recalculate Style, Layout and Paint for every frame.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="left is not a cheap transform">
                Moving a box with <Code>left</Code> lands it in the same place as <Code>translateX</Code>, but it
                runs layout and paint each frame. Animate <Code>transform</Code> instead.
              </Trap>
              <Trap title="Paint still costs without layout">
                A paint-only change is cheaper than a layout change, but repainting a large area (a full-page
                background, a big blurred shadow) every frame can still miss the frame budget.
              </Trap>
              <Trap title="The first transform may paint">
                Going from no transform to a transform can create a new layer, and that frame paints. Keep a{' '}
                <Code>transform</Code> (or <Code>will-change: transform</Code>) on elements you are about to
                animate; the Compositor layers lesson covers the cost.
              </Trap>
              <Trap title="What the console shows">
                The trace lines come from headless Edge, counting events between <Code>mark(&apos;start&apos;)</Code>{' '}
                and <Code>mark(&apos;end&apos;)</Code>. PrePaint and Layerize run once per frame, so the two waited
                frames show ×2 even with no change. The sample waits 2 s after load so that browser start-up work
                stays out of the window; with shorter waits the counts were not stable.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.html"
                question="The same page, but background changes instead of width. What does the trace show?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="A new background does not move any box, so there is no Layout between the marks. The pixels still change, so Paint runs."
              />
              <Quiz
                filename="predict.html"
                question="The box already has transform: translateX(0) and moves 50 px with transform. What does the trace show?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Style recalculates once to see the new transform. The box already has a transform, so the browser only updates that transform and the compositor moves the painted pixels: no Layout and no Paint. The box still reports x 58 (8 px margin + 50)."
              />
              <Quiz
                filename="predict.html"
                question="Now the box is position: relative and moves 50 px with left. Same place on screen. What does the trace show?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="left changes geometry, so layout runs and then paint, the same work as the width change. The box ends at the same x 58 as with transform, at a higher cost."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
