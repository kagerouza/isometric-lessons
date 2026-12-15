import { LessonPlayer } from '../../../components/LessonPlayer'
import {
  Article,
  Code,
  KeyItem,
  KeyList,
  LessonLink,
  Rules,
  Section,
  Term,
  Trap,
  Traps,
} from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function MonotonicStackPrefixSumsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="monotonic-stack-prefix-sums.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'index or range in focus' },
          { swatch: 'bg-macro', label: 'temps / waiting on the stack' },
          { swatch: 'bg-micro', label: 'answered / prefix sums' },
          { swatch: 'bg-webapi', label: 'quadratic cost' },
          { swatch: 'bg-neutral', label: 'not reached / no answer yet' },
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
              Both patterns trade a nested loop for one pass that remembers the right thing. A{' '}
              <Term>monotonic stack</Term> remembers the days still waiting for an answer; because a warmer day answers
              every colder one below it, the waiting temperatures are always falling from bottom to top.{' '}
              <Term>Prefix sums</Term> remember running totals, so the total of any range is the difference of two of
              them. Like the{' '}
              <LessonLink course="dsa" slug="two-pointers">
                sliding window
              </LessonLink>
              , each turns “for every i, look at many j” into work you can count on one hand per element.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="Monotonic stack">
                push every index once; pop it once, when the first larger value arrives. At most 2n operations, however
                the inner <Code>while</Code> looks.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Prefix sums">
                <Code>sums[k]</Code> is the total of the first k items, with <Code>sums[0] = 0</Code>. Then{' '}
                <Code>sum(i, j) = sums[j + 1] - sums[i]</Code>.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="The n² you avoid">
                scanning forward from every element: n(n − 1) / 2 comparisons in the worst case, 499 500 for n = 1000.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'A while inside a for is not automatically O(n²). Count how many times each element can enter and leave: here once each, so O(n) in total (amortised).',
                'Store indexes on the stack, not values: you need the index to write res, and a[index] gives the value back.',
                'Flip the comparison for other questions: > for next smaller, and walk from the right for previous greater. Stock spans, daily temperatures and the largest rectangle in a histogram all use it.',
                'Prefix sums cost O(n) once and O(1) per query; they only pay off when the array does not change between queries. With updates, use a Fenwick or segment tree.',
                'The same trick works in 2D (summed-area tables, used for image blurs) and for counts, not only sums.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="The slow version can win on easy input">
                On a rising array, slowNext finds every answer at the next index: n − 1 comparisons, fewer than the
                stack’s 2n − 1 operations (quiz 2). Big-O is about the worst case; see{' '}
                <LessonLink course="dsa" slug="big-o">
                  Big-O by counting
                </LessonLink>
                .
              </Trap>
              <Trap title="Off by one in the prefix array">
                <Code>sums</Code> has n + 1 entries, so the range i..j is <Code>sums[j + 1] - sums[i]</Code>. Writing{' '}
                <Code>sums[j]</Code> silently drops the last item (quiz 3). Add the leading 0 on purpose and name the
                formula once.
              </Trap>
              <Trap title="Large sums lose precision">
                JavaScript numbers are exact integers only up to 2⁵³ − 1. A long prefix array of large values can pass
                that; differences of two huge sums then come out wrong. Use <Code>BigInt</Code> when totals can grow
                that far.
              </Trap>
              <Trap title="< or <=: what happens to equal values">
                With <Code>&lt;</Code>, a day waits for a strictly warmer one, and equal temperatures stack up. With{' '}
                <Code>&lt;=</Code>, an equal day pops it: for <Code>[2, 2, 3]</Code> the first answer becomes 2 instead
                of 3. Decide which the question means; both run in O(n).
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="What are the answers, and how many pushes and pops?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="7 answers 2. 3 waits under 7; 5 pops it. 4 waits; 6 pops 4 and then 5, but not 7. 1 is pushed and the loop ends with 7, 6 and 1 unanswered: -1. Seven pushes and four pops: 11."
              />
              <Quiz
                question="A rising array. Which version does less work?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Each slow scan stops at the very next index: 4 comparisons in total. The stack pushes all 5 and every new value pops the previous one: 5 + 4 = 9. Both are O(n) here; only the falling input sinks the slow version."
              />
              <Quiz
                question="Which sum of a[1..3] is right?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="a[1..3] is 2 + 8 + 1 = 11. sums[4] − sums[1] = 16 − 5 = 11. sums[3] − sums[1] = 15 − 5 = 10 covers only a[1..2]: it forgot a[3]."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
