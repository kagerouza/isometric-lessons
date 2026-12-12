import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function FlexSizingLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="flex-sizing.html"
        steps={steps}
        outputTitle="browser"
        legend={[
          { swatch: 'bg-stack', label: 'this step’s declaration' },
          { swatch: 'bg-macro', label: 'flex container' },
          { swatch: 'bg-micro', label: 'free space, result' },
          { swatch: 'bg-webapi', label: 'overflow, below the floor' },
          { swatch: 'bg-neutral', label: 'plain item' },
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
              A flex container sizes its items in rounds. First each item is laid out at its{' '}
              <Term>flex-basis</Term>. Then the container compares the sum with its own size. If there is room
              left, that <Term>free space</Term> is handed out in proportion to <Code>flex-grow</Code>. If the
              items overflow, the excess is taken back in proportion to <Code>flex-shrink</Code> ×{' '}
              <Code>flex-basis</Code>, so big items give up more. Finally any item pushed past its{' '}
              <Code>min-width</Code> or <Code>max-width</Code> is frozen there and the rest is shared again.
            </p>
            <KeyList>
              <KeyItem swatch="bg-micro" name="Growing">
                each item gets free space × its grow ÷ the sum of grows, added to its basis. With unequal bases
                the final widths are not in the grow ratio.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Shrinking">
                each item loses overflow × (its shrink × its basis) ÷ the sum of those products. flex-grow plays
                no part.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="The min-width: auto floor">
                a flex item’s <Code>min-width</Code> defaults to <Code>auto</Code>, which works out to its
                min-content width (the longest word, an image, a fixed-width child). The item never shrinks below
                that unless you set <Code>min-width: 0</Code> or an <Code>overflow</Code> other than{' '}
                <Code>visible</Code>.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'flex: 1 means 1 1 0%: a zero basis, so all of the space is shared by grow and equal grows give equal widths.',
                'flex: auto means 1 1 auto: the basis is the item’s width (or its content), and only the leftover is shared.',
                'flex: none means 0 0 auto: the item keeps its basis and never flexes.',
                'flex-basis: auto uses width if it is set, otherwise the content size. flex-basis wins over width when both are set.',
                'Positive free space uses only flex-grow; negative free space uses only flex-shrink. They never mix in one pass.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="The item that won’t shrink">
                A long URL, a <Code>pre</Code> block or a wide table inside a flex item sets its min-content width,
                and the item pushes the whole row wider than the screen. Add <Code>min-width: 0</Code> to the item
                (and let the content wrap or scroll).
              </Trap>
              <Trap title="Nested flex items need it too">
                The floor applies at every level. If a flex item is itself a flex container, its own items may
                need <Code>min-width: 0</Code> as well before text truncation with <Code>text-overflow</Code> works.
              </Trap>
              <Trap title="Shrink 3 does not mean three times smaller">
                Shrink is weighted by basis. An item with shrink 3 and basis 100 loses as much as one with shrink
                1 and basis 300.
              </Trap>
              <Trap title="What the console shows">
                <Code>offsetWidth</Code> rounds to whole pixels; every width in this sample comes out exact. The
                items are empty and the chip is a fixed-width inline-block, so no number depends on fonts.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.html"
                question="Widths 100 and 200 in a 400 px row. What do flex: 1 and flex: auto give?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="flex: 1 has a 0 basis, so all 400 px is free and split 1 : 1. flex: auto starts from the widths, 100 + 200, and splits only the 100 px left: 50 each."
              />
              <Quiz
                filename="predict.html"
                question="a is 0 1 300px, b is 0 3 100px, the row is 300 px. How wide is each?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The overflow is 100. Weights are shrink × basis: 1 × 300 = 300 and 3 × 100 = 300, equal. Each loses 50: 250 and 50."
              />
              <Quiz
                filename="predict.html"
                question="Two flex: 1 items in a 200 px row; a holds a 300 px inline-block. Widths before and after min-width: 0 on a?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="a’s min-width: auto is its 300 px min-content, so a is frozen at 300 and b gets 200 − 300, clamped to 0. With min-width: 0 the floor is gone and the 200 px splits evenly."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
