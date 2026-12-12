import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function MergeSortLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="merge-sort.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'the tie' },
          { swatch: 'bg-macro', label: 'sorted run' },
          { swatch: 'bg-micro', label: 'just merged / done' },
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
              <Term>Merge sort</Term> never sorts anything big. It splits the array until every piece has one item,
              which is sorted by definition, and then only ever does one thing: <Term>merge</Term> two runs that are
              already sorted. Merging is easy because the smallest remaining item is always at the head of one of the
              two runs, so one comparison picks it.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="Run">
                a stretch of items already in order. Single items are runs of one; each merge turns two runs into one
                run twice as long.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Merge">
                compare the two heads, take the smaller, repeat. When one run runs out, copy the rest of the other
                without comparing. A merge of k items takes at most k − 1 comparisons.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Stable">
                equal items keep their input order. It comes from one character: <Code>{'<='}</Code> takes the left
                item on a tie.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'O(n log n) comparisons in the best, average and worst case: log₂ n levels, fewer than n comparisons per level.',
                'O(n) extra memory: every merge writes into a new array.',
                'Stable, as long as ties go to the left run.',
                'Already sorted input does not make it much faster, and reversed input does not make it slower.',
                'It reads the input front to back, so it also works on linked lists and on files too big for memory.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="< instead of <= breaks stability">
                With <Code>{'<'}</Code>, a tie takes the right item first and equal keys swap places. The output is still
                sorted, so tests on plain numbers never notice.
              </Trap>
              <Trap title="shift() in the merge loop">
                <Code>left.shift()</Code> reads nicely but moves every remaining element each time, which can make the
                merge O(n²). Walk the runs with indexes instead, as the sample does.
              </Trap>
              <Trap title="The comparisons count is not the whole cost">
                The sample also slices and copies arrays at every level. That is O(n log n) copying on top of the
                comparisons, and real implementations reuse one buffer to avoid it.
              </Trap>
              <Trap title="Array.prototype.sort is related">
                V8’s <Code>sort</Code> is TimSort: it finds runs that are already in order and merges them, so it is a
                merge sort that takes advantage of sorted input. See the Array.prototype.sort lesson.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="This merge uses < on age. What order do the names come out in?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="Sorted by age, but each tie went to the right run: Di came after Bob in the input and before him in the output, and Cy jumped ahead of Ann. With <= the result would be Bob Di Ann Cy."
              />
              <Quiz
                question="How many comparisons for sorted input, and for reversed input?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="When every item of one run is smaller than the other run’s head, the merge compares until that run is used up, then copies the rest. Sorted input empties the left run, reversed input the right, and the halves are the same size: 4 × 1 + 2 × 2 + 1 × 4 = 12 either way."
              />
              <Quiz
                question="What does this merge take by comparing, and what does it copy?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="2 vs 3 takes 2, then 9 is compared with 3, 4 and 5 and loses each time. The right run is now empty, so 9 is copied without a comparison. Four comparisons in all."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
