import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function GridTracksLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="grid-tracks.html"
        steps={steps}
        outputTitle="browser"
        legend={[
          { swatch: 'bg-stack', label: 'being sized or placed' },
          { swatch: 'bg-macro', label: 'column track' },
          { swatch: 'bg-micro', label: 'measured' },
          { swatch: 'bg-neutral', label: 'placed item' },
          { swatch: 'bg-webapi', label: 'skipped cell' },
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
              A grid does two separate jobs. <Term>Track sizing</Term> decides how wide each column and how tall
              each row is: fixed sizes first, then <Code>fr</Code> tracks split whatever is left, within the
              limits <Code>minmax()</Code> sets. <Term>Placement</Term> decides which cells each item takes:
              without explicit lines, an auto-placement cursor walks the cells in source order and never walks
              back. Read a grid by doing the two jobs one at a time.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="Track">
                one column or row of cells. Its size comes from <Code>grid-template-columns</Code> /{' '}
                <Code>-rows</Code>, or from <Code>grid-auto-rows</Code> for rows the grid creates itself.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Free space">
                the container size minus fixed tracks, content-sized tracks and gaps. Only this part is shared
                out to <Code>fr</Code> tracks, in proportion to their weights.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Hole">
                a cell the cursor passed because the next item did not fit there. With the default sparse
                packing it stays empty; <Code>grid-auto-flow: dense</Code> lets later items fill it.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Fixed and content-sized tracks are sized first; fr tracks share what remains, after gaps.',
                'One fr = free space ÷ total fr weight. A flexible track whose share is below its minimum is frozen at the minimum and the rest is shared again.',
                'minmax(min, max) clamps a track. A plain 1fr is minmax(auto, 1fr): it never shrinks below its content’s minimum width.',
                'Auto-placement goes row by row (grid-auto-flow: row) in source order. An item that does not fit moves the cursor forward; with sparse packing the cursor never goes back.',
                'Items with explicit lines are placed first; auto-placed items flow around them.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="1fr is not “one equal share”">
                A long word or a wide image inside a <Code>1fr</Code> column pushes it wider, because the track’s
                minimum is <Code>auto</Code>. Write <Code>minmax(0, 1fr)</Code> when columns must stay equal.
              </Trap>
              <Trap title="Gaps come out before fr">
                <Code>gap</Code> is not free space. Three columns and two 10 px gaps in a 500 px grid leave 480
                px for the tracks, not 500.
              </Trap>
              <Trap title="dense reorders what people see">
                <Code>grid-auto-flow: dense</Code> fills holes with later items, so the visual order no longer
                follows the source order. Keyboard focus and screen readers still follow the source.
              </Trap>
              <Trap title="What the console shows">
                <Code>getBoundingClientRect</Code> reports the border box, so with no padding or border a cell’s
                width is its track’s width. Positions are taken from the grid’s corner, so the 8 px body margin
                drops out.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.html"
                question="A 500 px grid with a 10 px gap and columns 200px 1fr 1fr. How wide is each cell?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="The fixed track and the two gaps come out first: 500 − 200 − 20 = 280 px of free space, two shares of 140."
              />
              <Quiz
                filename="predict.html"
                question="The first cell holds a 300 px wide child. What are the track widths, before and after minmax(0, 1fr)?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="1fr means minmax(auto, 1fr), and auto is the content’s minimum: 300 px. That track freezes at 300 and the other gets the remaining 100. With a minimum of 0 nothing freezes, so the two shares are equal and the child overflows."
              />
              <Quiz
                filename="predict.html"
                question="The lesson’s grid, with grid-auto-flow: dense. Where do w and f go now?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="w still cannot fit the one free cell in row 2, so it goes to row 3. But dense packing restarts the search from the first cell for every item, so f fills the hole at row 2, column 3."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
