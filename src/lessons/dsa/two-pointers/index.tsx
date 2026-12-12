import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function TwoPointersLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="two-pointers.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'compared now' },
          { swatch: 'bg-webapi', label: 'ruled out by this check' },
          { swatch: 'bg-neutral', label: 'ruled out' },
          { swatch: 'bg-micro', label: 'the pair' },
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
              Brute force asks the same question about every pair, and learns nothing from the answers. Two pointers
              use what each answer tells you. On a sorted array, if <Code>nums[lo] + nums[hi]</Code> is too big,
              then <Code>nums[hi]</Code> is too big with <em>every</em> remaining partner, because <Code>nums[lo]</Code>{' '}
              is the smallest of them. One comparison rules out a whole row of pairs, so one index can move and never
              come back. Two indexes that only move forward visit at most n positions in total.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="Opposite ends">
                <Code>lo</Code> from the left, <Code>hi</Code> from the right, moving toward each other. Pair sums,
                palindromes, reversing in place. Needs sorted data or a symmetric question.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Same direction">
                a slow and a fast index. The fast one reads, the slow one writes: removing duplicates or filtering in
                place without a second array.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Sliding window">
                the range between two indexes. Moving right adds one element, moving left removes one, so the
                window’s sum or count is updated in O(1) instead of recomputed.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Brute force over pairs is O(n²): n(n − 1) / 2 pairs.',
                'Two pointers are O(n) when each step moves at least one pointer and no pointer ever moves back.',
                'Write down why a move is safe: which elements it rules out, and why none of them can be in the answer.',
                'Pair-sum with two pointers needs a sorted array. If the input is not sorted, sorting first costs O(n log n), or use a Set of seen values for O(n).',
                'A sliding window keeps a running total: add the element entering on the right, subtract the one leaving on the left.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="lo < hi, not lo <= hi">
                A pair needs two different elements. With <Code>{'lo <= hi'}</Code> the loop can pair an element with
                itself and report 5 + 5 for a target of 10 when only one 5 exists.
              </Trap>
              <Trap title="Unsorted input breaks the argument">
                The rule “too big, so drop the right end” only holds when the right end is the largest. On unsorted
                data two pointers silently miss pairs.
              </Trap>
              <Trap title="Sorting loses the original indexes">
                If the question asks for positions in the original array, sort an array of <Code>[value, index]</Code>{' '}
                pairs, or use a <Code>Map</Code> from value to index instead.
              </Trap>
              <Trap title="Windows over strings need a count, not a sum">
                For “longest substring without repeats”, the window state is a <Code>Map</Code> of character counts.
                The pattern is the same: grow on the right, shrink on the left while the window is invalid.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="No pair adds up to 100. How many checks, and where do the pointers stop?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="Every sum is below 100, so only lo moves: 0, 1, 2, 3, 4, 5. When lo reaches hi the loop ends. Five checks for six numbers, where brute force would try all 15 pairs."
              />
              <Quiz
                question="What are the window sums, and the largest one?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The first window 2 + 1 + 5 is 8. Each slide adds the new element and subtracts the one that fell out: 8 + 1 − 2 = 7, 7 + 3 − 1 = 9, 9 + 2 − 5 = 6. Each window costs two operations, whatever k is."
              />
              <Quiz
                question="What do slow + 1 and the array look like at the end?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="fast reads every element; slow only moves when fast finds a new value, and writes it there. The first 4 slots hold 1 2 3 4. The rest is left over from the original array: in-place algorithms return a length, and everything past it is junk."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
