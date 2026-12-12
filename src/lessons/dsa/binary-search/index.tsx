import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function BinarySearchLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="binary-search.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'mid: compared now' },
          { swatch: 'bg-macro', label: 'still in range (lo..hi)' },
          { swatch: 'bg-neutral', label: 'ruled out' },
          { swatch: 'bg-micro', label: 'found' },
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
              Binary search keeps one promise: <em>if the target is in the array, it is between lo and hi</em>. Every
              step compares the middle element and throws away the half that cannot hold the target, without looking
              at it. The range shrinks from n to n/2 to n/4, so after about log₂ n steps it is either found or the
              range is empty. All the classic bugs come from breaking the promise: a range that excludes a real
              candidate, or a loop that stops one step too early.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="The range">
                <Code>lo</Code> and <Code>hi</Code> are both inclusive here: <Code>hi = nums.length - 1</Code>, the
                loop runs while <Code>{'lo <= hi'}</Code>, and the range is empty only when lo passes hi.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="The middle">
                <Code>Math.floor((lo + hi) / 2)</Code>. After comparing it, move past it: <Code>lo = mid + 1</Code> or{' '}
                <Code>hi = mid - 1</Code>, so the range always shrinks.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Where lo stops">
                when the target is missing, lo ends at the index where it would be inserted. That makes the same loop
                useful for “first element ≥ x” questions.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Binary search is O(log n): 20 steps for a million elements, 30 for a billion.',
                'It needs sorted data. Sorting first costs O(n log n), so it pays off when you search the same array many times.',
                'Pick one convention and keep it: inclusive hi with lo <= hi, or exclusive hi (hi = length) with lo < hi and hi = mid.',
                'Every branch must shrink the range. lo = mid (instead of mid + 1) can loop forever on a two-element range.',
                'Array.prototype.indexOf and includes scan linearly. JavaScript has no built-in binary search; write it, or keep a sorted array and a small helper.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="lo < hi with an inclusive hi">
                Mixing the two conventions skips the last candidate: when lo and hi meet on the target, the loop has
                already stopped. Quiz 1 shows it missing both ends of the array.
              </Trap>
              <Trap title="Searching unsorted data fails silently">
                Binary search does not check its input. On unsorted data it returns -1 for values that are right there,
                with no error.
              </Trap>
              <Trap title="Duplicates: which one did you find?">
                With repeated values, the plain loop returns whichever copy mid lands on. To get the first one, keep
                going left after a match (<Code>hi = mid - 1</Code>) and remember the last match.
              </Trap>
              <Trap title="Numbers sorted as strings">
                <Code>[10, 9, 1].sort()</Code> gives <Code>[1, 10, 9]</Code>: the default sort compares strings. Binary
                search over that array compares numbers and gets lost. Sort with <Code>(a, b) =&gt; a - b</Code>.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="The loop says lo < hi. What do the three searches return?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="search(3) hits mid 1 on the first step. search(7) narrows to lo = hi = 3, and search(1) to lo = hi = 0, but lo < hi is false there, so the last candidate is never compared. With lo <= hi both would be found."
              />
              <Quiz
                question="How many steps to rule out a value larger than every one of a million elements?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Each step halves the range, and 2²⁰ is just over a million, so the range is empty after 20 steps. A linear scan would compare all 1,000,000 elements."
              />
              <Quiz
                question="The array is not sorted. What do the three searches return?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="7 happens to sit at the first mid. For 9, 7 < 9 sends the search right, away from index 0 where 9 is. For 5, 7 > 5 sends it left, away from index 4. No error, just wrong answers."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
