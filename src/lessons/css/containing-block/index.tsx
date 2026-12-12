import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function ContainingBlockLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="containing-block.html"
        steps={steps}
        outputTitle="browser"
        legend={[
          { swatch: 'bg-stack', label: 'this step’s box' },
          { swatch: 'bg-macro', label: 'containing block / scroll container' },
          { swatch: 'bg-micro', label: 'measured' },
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
              <Code>top</Code>, <Code>left</Code> and percentage sizes are always measured from some box: the{' '}
              <Term>containing block</Term>. Each <Code>position</Code> value looks for it in a different place.
              Before you ask where a box will land, ask which box it measures from, and walk up the tree to find
              it.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="absolute">
                the padding box of the nearest ancestor whose <Code>position</Code> is not <Code>static</Code>{' '}
                (or that has a transform, filter or containment). With none, the initial containing block: a
                viewport-sized rectangle at the top of the page.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="fixed">
                the viewport, so it stays put while the page scrolls. An ancestor with <Code>transform</Code>,{' '}
                <Code>filter</Code>, <Code>perspective</Code>, <Code>contain: paint</Code> or a matching{' '}
                <Code>will-change</Code> captures it, and it then behaves like absolute inside that ancestor.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="sticky">
                normal flow until it would cross an edge of its nearest scroll container, then held at that
                inset, but never outside its parent’s box.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'relative, absolute, fixed and sticky all make a box positioned, and a positioned box is the containing block for its absolute descendants.',
                'absolute measures from the padding box: inside the border, ignoring the padding. Percent widths are a share of that padding box.',
                'fixed measures from the viewport unless an ancestor has transform, filter, perspective, backdrop-filter, contain: paint/layout, or will-change naming one of those.',
                'sticky offsets are measured from the scroll container’s edges and limited by the parent’s content box.',
                'Any overflow other than visible makes an element a scroll container, even overflow: hidden, and sticky then measures from it.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="A modal inside an animated card">
                A <Code>position: fixed</Code> modal rendered inside a card with a <Code>transform</Code> (or a
                running transform animation) is trapped in the card. Render overlays near the root, for example
                through a portal.
              </Trap>
              <Trap title="overflow: hidden breaks sticky">
                <Code>overflow: hidden</Code> on any ancestor makes it the scroll container. It never scrolls, so
                the sticky box never sticks while the page scrolls.
              </Trap>
              <Trap title="A sticky box in a short parent">
                If the parent is only as tall as the sticky box, there is no room to stick: the parent’s edge
                pushes it out straight away. Make the parent the section the box should follow.
              </Trap>
              <Trap title="What the console shows">
                <Code>getBoundingClientRect</Code> returns viewport coordinates. body’s margin is set to 0, so
                the card’s border box starts at (40, 40). The bar is measured from the top of its scroll container.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.html"
                question="abs has bottom: 0 inside a plain div with a margin. Where does it land?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No ancestor is positioned, so abs measures from the initial containing block: the 800 × 600 viewport rectangle. bottom: 0 puts its 50 px box at y 550; the wrapper and its margin play no part."
              />
              <Quiz
                filename="predict.html"
                question="The card is 200 px wide with 20 px padding and a 10 px border. How wide is a width: 50% absolute child?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The containing block is the card’s padding box: 200 + 20 + 20 = 240 px. Half of that is 120. The border is outside it."
              />
              <Quiz
                filename="predict.html"
                question="The page scrolls 300 px. Where is the sticky bar, before and after its parent gets overflow: hidden?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="First the page is the scroll container, so the bar sticks at the top: 0. overflow: hidden makes .wrap the scroll container; .wrap itself never scrolls, so the bar just travels with the page, 100 − 300 = −200."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
