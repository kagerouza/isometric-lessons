import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function MarginCollapseLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="margin-collapse.html"
        steps={steps}
        outputTitle="browser"
        legend={[
          { swatch: 'bg-stack', label: 'this step’s declaration' },
          { swatch: 'bg-macro', label: 'new BFC' },
          { swatch: 'bg-micro', label: 'the margin that counts' },
          { swatch: 'bg-webapi', label: 'margin absorbed' },
          { swatch: 'bg-neutral', label: 'box or margin' },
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
              In block flow, a vertical margin is not a gap a box owns. It is a demand: “keep at least this much
              space here.” When two of those demands touch, with nothing between them, the browser satisfies both
              with a single space as large as the larger one. That is <Term>margin collapsing</Term>. It happens
              between siblings, between a parent and its first or last child, and between the top and bottom
              margins of an empty box. The surprise is the parent case: a child’s margin can end up outside its
              parent, moving the parent instead.
            </p>
            <KeyList>
              <KeyItem swatch="bg-micro" name="Collapsed margin">
                the largest positive margin plus the most negative one. 30 and 20 give 30; 30 and -10 give 20;
                -10 and -30 give -30.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Absorbed margin">
                a smaller margin that fits inside a larger one and adds nothing. Removing it changes nothing on
                the page.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="What stops it">
                anything between the two margins: padding, a border, a line of content, clearance, or an edge of
                a new block formatting context (<Code>display: flow-root</Code>, <Code>overflow</Code> other than{' '}
                <Code>visible</Code>, <Code>inline-block</Code>, flex and grid items).
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Only vertical margins (block direction) collapse. Horizontal margins always add up.',
                'Margins collapse only between boxes in the same block formatting context. Flex and grid items never collapse with each other.',
                'A parent’s top margin collapses with its first child’s when the parent has no top border, no top padding and nothing before the child.',
                'A parent’s bottom margin collapses with its last child’s when the parent also has height: auto and no bottom border or padding.',
                'An empty box with no height, padding or border lets its own top and bottom margins collapse through it.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="The heading that moves the card">
                An <Code>h2</Code> with a top margin at the start of a card pushes the whole card down and leaves
                the card’s background starting below the gap. Give the card <Code>display: flow-root</Code> or a
                padding, or remove the heading’s top margin.
              </Trap>
              <Trap title="A BFC box still collapses with its siblings">
                <Code>flow-root</Code> stops margins crossing its own edge, between the box and its children. Two
                sibling <Code>flow-root</Code> boxes still collapse their margins with each other, because both
                sit in the parent’s context.
              </Trap>
              <Trap title="Switching to flex changes the spacing">
                Turning a column of blocks into <Code>display: flex; flex-direction: column</Code> stops collapsing,
                so gaps grow from the larger margin to the sum. Prefer <Code>gap</Code> in flex and grid layouts.
              </Trap>
              <Trap title="What the console shows">
                The sample sets <Code>body {'{'} margin: 0 {'}'}</Code>, so <Code>getBoundingClientRect().top</Code> is
                measured from the top of the page. a is 0 to 40 px tall, so the a→b gap is b’s top minus 40.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.html"
                question="An empty div with margins 20 above and 30 below sits between a and b. How big is the gap?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="The empty div has no height, padding or border, so its own top and bottom margins touch and collapse through it, and then with a and b on either side. All of them become one margin: the largest, 30."
              />
              <Quiz
                filename="predict.html"
                question="a has margin-bottom 30, b has margin-top -50. Where does b start?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Largest positive plus most negative: 30 + (-50) = -20. b starts 20 px above a’s bottom edge (40), at 20, overlapping a."
              />
              <Quiz
                filename="predict.html"
                question="The same two margins, 30 and 20. What is the gap, before and after the parent becomes a flex column?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="In block flow the margins collapse to 30. Flex items are laid out by the flex container, not in a block formatting context, and their margins never collapse: 30 + 20 = 50."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
