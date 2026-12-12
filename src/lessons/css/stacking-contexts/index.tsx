import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function StackingContextsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="stacking-contexts.html"
        steps={steps}
        outputTitle="browser"
        legend={[
          { swatch: 'bg-stack', label: 'this step’s declaration' },
          { swatch: 'bg-macro', label: 'stacking context' },
          { swatch: 'bg-micro', label: 'on top at (50, 100)' },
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
              A <Term>stacking context</Term> is a platform. Everything inside it is painted together, as one
              layer, and the platform as a whole gets a single rank among its siblings in the parent context.{' '}
              <Code>z-index</Code> sorts boxes only on the platform they stand on. That is why{' '}
              <Code>z-index: 9999</Code> can lose to <Code>z-index: 2</Code>: if the 9999 stands on a platform
              ranked 1, it can never rise above a sibling platform ranked 2, however high it climbs on its own.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="Forms a context">
                the root element; a positioned box with <Code>z-index</Code> other than <Code>auto</Code>; a flex
                or grid item with a <Code>z-index</Code>; <Code>opacity</Code> below 1; any <Code>transform</Code>,{' '}
                <Code>filter</Code>, <Code>perspective</Code>, <Code>clip-path</Code> or <Code>mask</Code>;{' '}
                <Code>isolation: isolate</Code>; <Code>position: fixed</Code> or <Code>sticky</Code>;{' '}
                <Code>will-change</Code> naming any of those; <Code>contain: paint</Code>.
              </KeyItem>
              <KeyItem swatch="bg-neutral" name="Plain box">
                no platform of its own. Positioned boxes with <Code>z-index: auto</Code> paint in the nearest
                context, at level 0, in document order. Their children compete in that same context.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Who wins">
                walk up from both boxes to the first context they share, then compare the ranks of the two
                branches there. Numbers further down never take part.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Each stacking context paints in this order: its own background, children with negative z-index, in-flow blocks, floats, inline content, z-index: auto and 0 boxes in document order, then positive z-index from low to high.',
                'z-index only applies to positioned boxes and to flex and grid items. On a static block it does nothing.',
                'A context is atomic: nothing outside it can paint between its children.',
                'Equal ranks paint in document order, so the later box wins.',
                'Debug with DevTools’ Layers panel or by asking each ancestor: does this one form a context?',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="An animation creates a context">
                <Code>transform</Code> and <Code>opacity</Code> animations form a context while they run (and
                with <Code>will-change</Code>, before they run). A dropdown inside an animating card can suddenly
                slip under its neighbours.
              </Trap>
              <Trap title="Negative z-index escapes the parent’s background">
                A child with <Code>z-index: -1</Code> paints behind its parent’s background, unless the parent
                forms a context. Give the parent <Code>isolation: isolate</Code> or <Code>z-index: 0</Code> to
                keep the child inside.
              </Trap>
              <Trap title="isolation: isolate is the honest fix">
                When you need a component’s z-indexes to stay inside it, <Code>isolation: isolate</Code> forms a
                context and does nothing else: no new containing block, no visual change.
              </Trap>
              <Trap title="What the console shows">
                <Code>elementFromPoint</Code> hit-tests in paint order, so it names the box painted on top at that
                point. The sample runs in an 800 × 600 viewport with the default 8 px body margin.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.html"
                question="badge has z-index 100, bar has 1. Which is on top where they overlap?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="transform: scale(1) changes nothing on screen but makes card a stacking context, painted at level 0 with the auto boxes. badge’s 100 only ranks it inside card, and bar’s 1 beats card’s 0 in the root."
              />
              <Quiz
                filename="predict.html"
                question="What is on top at (60, 60), before and after the parent gets z-index: 0?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="With no context on box, the -1 child joins the root context and paints behind box’s background. z-index: 0 makes box a context, and a context always paints its own background first, under its negative children."
              />
              <Quiz
                filename="predict.html"
                question="a has z-index 10 and overlaps b. Who wins, before and after both move into a flex container?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="On a static block, z-index is ignored, so the later box b paints over a. Flex items honour z-index without being positioned, so inside the flex column a’s 10 lifts it above b."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
