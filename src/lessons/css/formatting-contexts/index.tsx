import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function FormattingContextsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="formatting-contexts.html"
        steps={steps}
        outputTitle="browser"
        legend={[
          { swatch: 'bg-stack', label: 'this step’s declaration' },
          { swatch: 'bg-macro', label: 'formatting context' },
          { swatch: 'bg-micro', label: 'the result' },
          { swatch: 'bg-webapi', label: 'float poking out' },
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
              Every box is laid out by some <Term>formatting context</Term>: a set of rules for placing its
              children. In a <Term>block formatting context</Term> (BFC), block boxes stack vertically and their
              vertical margins can collapse. In an <Term>inline formatting context</Term>, inline boxes flow side by
              side in line boxes that wrap. Floats live in a BFC too: they shorten the line boxes next to them but
              leave the block boxes alone. A box that establishes a <em>new</em> BFC seals itself off: what
              happens inside, floats and margins included, stays inside, and what floats outside cannot overlap it.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="Establishes a new BFC">
                the root element; <Code>display: flow-root</Code>; <Code>overflow</Code> other than{' '}
                <Code>visible</Code> and <Code>clip</Code>; <Code>inline-block</Code>; floats and absolutely
                positioned boxes; flex and grid items; table cells; <Code>contain: layout</Code> or{' '}
                <Code>paint</Code>; multi-column containers.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Float poking out">
                a parent in the same BFC as its float sizes itself from in-flow content only, so the float can
                hang out of its bottom and into the next box.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="What a new BFC does">
                grows to contain its floats; keeps its border box clear of floats outside it; keeps its children’s
                margins from collapsing through its edge.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'A container whose children are all inline-level lays them out in an inline formatting context; if it mixes block and inline children, the inline runs are wrapped in anonymous block boxes.',
                'width and height do not apply to non-replaced inline boxes such as a span. inline-block makes the box an atomic inline that does take a size.',
                'Floats shorten line boxes in the same BFC. Block boxes in that BFC are laid out as if the float were not there.',
                'A BFC root’s height (with height: auto) includes the floats inside it.',
                'Margins collapse only between boxes in the same BFC, so a BFC root’s children cannot collapse with it, but the BFC root itself still collapses with its siblings.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="overflow: hidden as a float fix">
                <Code>overflow: hidden</Code> contains floats because it makes a BFC, but it also clips anything
                that sticks out, like a focus ring or a dropdown. <Code>display: flow-root</Code> does only the BFC
                part.
              </Trap>
              <Trap title="The old clearfix">
                <Code>::after {'{'} content: ''; display: block; clear: both {'}'}</Code> works by adding a cleared box
                after the floats. It contains floats but does not stop margin collapse. flow-root replaces it.
              </Trap>
              <Trap title="A BFC next to a float narrows">
                A <Code>flow-root</Code> or <Code>overflow: auto</Code> box beside a float shrinks to fit the space
                left. If it has a fixed width too wide for that space, it drops below the float instead.
              </Trap>
              <Trap title="What the console shows">
                The sample sets <Code>body {'{'} margin: 0 {'}'}</Code> and gives <Code>.box</Code>{' '}
                <Code>font-size: 0</Code>, so the line box is exactly the chips’ 20 px on any machine.{' '}
                <Code>offsetLeft</Code> is measured from the body.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.html"
                question="box holds only a float. What is its height, before and after overflow: hidden?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="With no in-flow content, box is 0 px tall and the float hangs out of it. overflow: hidden makes box a new BFC, and a BFC root grows to contain its floats: 80."
              />
              <Quiz
                filename="predict.html"
                question="Both siblings are display: flow-root. Do their margins of 30 and 20 still collapse?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="flow-root seals the box’s own edge from its children’s margins. a and b themselves are still siblings in the body’s BFC, so their margins collapse to the larger one."
              />
              <Quiz
                filename="predict.html"
                question="An empty span has width: 100px. How wide is it, before and after display: inline-block?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="A span is a non-replaced inline box: width does not apply, and with no content it is 0 wide. As an inline-block it is laid out as one atomic box with its own size: 100."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
