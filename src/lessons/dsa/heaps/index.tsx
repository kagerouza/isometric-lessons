import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function HeapsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="heaps.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'value being pushed or sifted' },
          { swatch: 'bg-macro', label: 'stored value' },
          { swatch: 'bg-webapi', label: 'just swapped' },
          { swatch: 'bg-micro', label: 'popped' },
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
              A <Term>binary heap</Term> is a complete binary tree stored flat in an array: the root at index 0, the
              children of index <Code>i</Code> at <Code>2i + 1</Code> and <Code>2i + 2</Code>, the parent at{' '}
              <Code>(i − 1) {'>>'} 1</Code>. A <Term>min-heap</Term> keeps one rule, every parent ≤ its children, so
              the smallest value is always at index 0. Push and pop break the rule at one end of the tree and repair it
              by swapping along a single path.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="Sift up (push)">
                append at the end, then swap with the parent while the parent is larger. At most one swap per level.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Sift down (pop)">
                move the last value into the root, then swap with the smaller child while a child is smaller. Always
                the smaller one, or the rule breaks on the other side.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Priority queue">
                the interface a heap gives you: peek the minimum in O(1), push and pop in O(log n). Values with equal
                priority come out in no particular order.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'A heap is only partly ordered: parent before child. Siblings and cousins can be in any order.',
                'The tree is always complete (filled left to right), which is why an array with no gaps can hold it.',
                'push and pop are O(log n) because the tree is about log₂ n levels tall; peek is O(1).',
                'Building a heap from n values by pushing them one by one is O(n log n); popping them all gives them back sorted (heapsort).',
                'For a max-heap, flip the comparisons, or push negated numbers into a min-heap.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Sorting on every insert is not a heap">
                <Code>{'queue.push(x); queue.sort(...)'}</Code> works but costs O(n log n) per insert, and{' '}
                <Code>shift()</Code> to take the front costs O(n) more. A heap does both in O(log n).
              </Trap>
              <Trap title="Comparisons with undefined are false">
                <Code>heap[l] {'<'} heap[m]</Code> is false when <Code>l</Code> is past the end, because{' '}
                <Code>undefined</Code> compares false with everything. The sample relies on that to skip missing
                children; a bounds check says it more plainly.
              </Trap>
              <Trap title="Objects need a comparator">
                For tasks or graph nodes, compare a priority field (<Code>a.dist {'<'} b.dist</Code>), never the
                objects themselves. Two objects compared with <Code>{'<'}</Code> turn into strings first.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="What are the children of index 1, and the parent of index 5?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="The children of index 1 are at 2 × 1 + 1 = 3 and 4: the values 9 and 7. The parent of index 5 is (5 − 1) >> 1 = 2, which holds 3."
              />
              <Quiz
                question="Which of these arrays are valid min-heaps?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The first one: every parent is ≤ its children, even though 5 sits before 2. The second fails at once: 6 is the parent of 5. In the third, index 4 holds 1 but its parent, index 1, holds 3."
              />
              <Quiz
                question="The heap holds one value. What do two pops return, and how long is the array after?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="The first pop moves 4 onto itself, shortens the array to empty, and returns 4. The second reads heap[0] as undefined; writing heap[0] grows the array to 1 and pop() shrinks it back to 0. Every comparison with undefined is false, so the loop returns at once."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
