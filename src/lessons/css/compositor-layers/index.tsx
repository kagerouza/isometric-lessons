import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function CompositorLayersLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="compositor-layers.html"
        steps={steps}
        outputTitle="browser"
        legend={[
          { swatch: 'bg-stack', label: 'this step’s change' },
          { swatch: 'bg-macro', label: 'own layer · compositor' },
          { swatch: 'bg-micro', label: 'stage skipped' },
          { swatch: 'bg-webapi', label: 'forced or costly work' },
          { swatch: 'bg-neutral', label: 'plain box' },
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
              The browser paints the page into one or more <Term>compositor layers</Term>: flat textures that the
              compositor stacks into the final frame, usually on the GPU and off the main thread. Moving or fading a
              whole layer is cheap: the compositor draws the same texture at a new offset or with a new alpha. A{' '}
              <Code>transform</Code> or <Code>opacity</Code> change on an element that already has its own layer
              needs new style and nothing else: no layout, because the layout box does not move, and no paint,
              because the pixels inside the layer do not change. <Code>left</Code>, <Code>width</Code> and{' '}
              <Code>margin</Code> move the layout box, so they cost layout and a repaint, layer or not.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="Own layer">
                promoted by <Code>will-change: transform</Code> or <Code>opacity</Code>, a running transform or
                opacity animation, 3D transforms, <Code>video</Code> and <Code>canvas</Code>, and anything that would
                otherwise have to paint above a layer.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Skipped">
                layout and paint for a transform or opacity change on a promoted element. The trace shows no forced
                layout for its reads.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Cost">
                each layer is a texture of roughly width × height × 4 bytes (times DPR²), plus the work of keeping
                it in sync.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'transform and opacity never change layout; on a promoted element they skip paint as well.',
                'offsetLeft, offsetTop and offsetWidth report the layout box and ignore transforms. getBoundingClientRect() includes them.',
                'will-change: transform promotes the element ahead of time, so the first frame of an animation does not pay to create the layer.',
                'A layer does not make layout properties cheap: animating left on a promoted element still lays out every frame.',
                'Promote just before something moves and remove will-change afterwards. Hundreds of layers cost memory and compositing time.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="The first transform is not free without will-change">
                Going from no transform to some transform makes the element a stacking context and a containing
                block, and Chromium lays out once for that. After that, changing the value only needs style. With{' '}
                <Code>will-change: transform</Code> that cost is paid up front.
              </Trap>
              <Trap title="will-change changes stacking">
                <Code>will-change: transform</Code> creates a stacking context and a containing block for fixed
                descendants, even before any transform is applied. A <Code>position: fixed</Code> child stops being
                fixed to the viewport.
              </Trap>
              <Trap title="Layer explosion">
                A box that paints above a promoted layer may need its own layer too, so one{' '}
                <Code>will-change</Code> under a list can promote many siblings. DevTools’ Layers panel shows each
                layer and its memory.
              </Trap>
              <Trap title="What the trace can and cannot show">
                The sample measures only synchronous work, which is the same on every run: style recalcs and forced
                layouts. Paint and composite happen in frames, and their counts changed from run to run in headless
                Edge, so the paint and layer claims here are explanation, not console output.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.html"
                question="No will-change. Three transforms, each followed by a read. What is logged, and how many forced layouts?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="The first transform turns the box into a transformed element (a stacking context and containing block), which needs one layout, forced by the first read. The next two only change the transform’s value: style, no layout. offsetLeft ignores transforms throughout."
              />
              <Quiz
                filename="predict.html"
                question="The box is promoted with will-change: transform, but the loop moves it with left. How many forced layouts?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="A layer saves paint for transform and opacity changes, not layout. left moves the layout box, so every read after a write forces a layout, layer or not."
              />
              <Quiz
                filename="predict.html"
                question="After translateX(50px), what do offsetLeft and getBoundingClientRect().left say, and is any layout forced?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="offsetLeft is the layout position (the 8 px body margin), which a transform never changes. getBoundingClientRect() applies transforms, so it reports 8 + 50. Neither read needed a new layout: the transform only made style stale."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
