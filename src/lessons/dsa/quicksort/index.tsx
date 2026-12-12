import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function QuicksortLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="quicksort.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'pivot / i' },
          { swatch: 'bg-webapi', label: 'swapped' },
          { swatch: 'bg-micro', label: 'in its final slot' },
          { swatch: 'bg-macro', label: 'in the range' },
          { swatch: 'bg-neutral', label: 'outside the range / j' },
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
              <Term>Quicksort</Term> does its work on the way down, where merge sort does it on the way up. Each call
              picks a <Term>pivot</Term> and <Term>partitions</Term> its range: smaller items to the left, the rest to
              the right, pivot in between. After that one pass the pivot is in its final slot, and the two sides never
              need to be compared with each other again. Recurse on both sides and the array is sorted, in place.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="Pivot">
                the value everything in the range is compared with. Its final slot is decided the moment partition
                ends.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Swap">
                how an item crosses to the small side: it trades places with the first item that is not small. No
                extra array is needed.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Balance">
                a pivot near the middle halves the range, giving log₂ n levels. A pivot at either end removes one item
                per level, giving n levels.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Average O(n log n) comparisons, and fast in practice: it scans memory in order and allocates nothing.',
                'Worst case O(n²), when every pivot is the smallest or largest item in its range.',
                'With the last item as pivot, sorted and reversed input both hit the worst case.',
                'Not stable: a swap can carry an item past another with the same key.',
                'Extra memory is only the recursion: O(log n) deep when balanced, O(n) in the worst case.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Sorted data is common">
                Data that arrives already sorted, or nearly sorted, is normal (ids, timestamps). A first-or-last pivot
                turns that common case into the slowest one. Use the middle item, a random one, or the median of three.
              </Trap>
              <Trap title="Many equal keys">
                This partition sends equal items to one side only, so an array of identical values is also n². A
                three-way partition (less, equal, greater) handles duplicates in one pass.
              </Trap>
              <Trap title="Deep recursion">
                The n² case is also n levels deep. On a large array that can overflow the call stack. Recursing into
                the smaller side first and looping on the larger keeps the depth at O(log n).
              </Trap>
              <Trap title="JavaScript’s sort is not quicksort">
                V8 used quicksort for long arrays until version 7.0 and switched to TimSort, which is stable. If you
                write your own quicksort for objects, equal keys may come out reordered.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="How many comparisons for reversed input, and for seven equal values?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="Reversed input puts the smallest item last, so each pivot ends up at one end of its range: 6 + 5 + 4 + 3 + 2 + 1. With all values equal, nothing is smaller than the pivot, so it stays put and again peels off one item per call."
              />
              <Quiz
                question="This quicksort sorts people by age. What order do the names come out in?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The ages are sorted, but Di now comes before Bob, though Bob was first in the input. A swap carried Di past him. Quicksort is not stable."
              />
              <Quiz
                question="The middle item is swapped to the end and used as the pivot. How many comparisons for the sorted input now?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="On sorted input the middle item is the median, so every partition halves its range, just like the shuffled array in the lesson. 21 comparisons drop to 10."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
