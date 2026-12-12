import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function BinarySearchTreesLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="binary-search-trees.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'compared now' },
          { swatch: 'bg-macro', label: 'stored node' },
          { swatch: 'bg-micro', label: 'inserted / found' },
          { swatch: 'bg-neutral', label: 'passed on the way down' },
          { swatch: 'bg-webapi', label: 'step down a chain' },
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
              A <Term>binary search tree</Term> stores keys in nodes with at most two children, and keeps one rule
              everywhere: everything in a node’s left subtree is smaller, everything in its right subtree is larger.
              Insert and find both start at the root and make one comparison per level, going left or right. So the
              cost of every operation is the <Term>height</Term> of the tree, and the height depends entirely on the
              order the keys arrived in.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="One comparison per level">
                each step discards a whole subtree. In a balanced tree that is half of the remaining keys, which is
                the same halving that binary search does on a sorted array.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Balanced">
                every level full before the next starts. n keys fit in about log₂ n levels: 7 keys in 3, a million
                in 20.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Degenerate">
                sorted or reverse-sorted input puts every key on the same side. The tree becomes a linked list, n
                levels tall, and every operation is O(n).
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'insert, find and delete cost O(height): O(log n) when balanced, O(n) when not.',
                'An in-order walk (left, node, right) visits the keys in sorted order. That is the tree’s other superpower besides lookup.',
                'Decide what happens to equal keys: this sample sends them right, so a find stops at the first one.',
                'Red-black and AVL trees rebalance with rotations after each insert, which guarantees O(log n) height.',
                'JavaScript has no built-in sorted map. Map keeps insertion order, not key order.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Real data often arrives sorted">
                Timestamps, auto-increment ids and alphabetical imports all come in order. A plain BST fed from them is
                a list. Shuffle first, or use a self-balancing tree.
              </Trap>
              <Trap title="Checking only parent and child is not enough">
                A key must be inside the range set by all its ancestors, not just on the right side of its parent. A
                12 under 10’s left subtree breaks the tree even when it sits correctly to the right of 5.
              </Trap>
              <Trap title="A line that starts with [">
                After <Code>root = null</Code>, a line beginning with <Code>[</Code> continues the expression and reads
                as <Code>null[…]</Code>. That is why the sample gives the sorted keys their own name.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="What does the in-order walk print?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="Left subtree, then the node, then the right subtree. Because every left key is smaller and every right key larger, that visits the keys in ascending order, whatever shape the tree has."
              />
              <Quiz
                question="Same seven keys, three insertion orders. How tall is each tree?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="4 first, then 2 and 6, then the rest fills three full levels. Sorted input builds a chain of 7. The third order puts 1, 2, 3 in a chain under 4’s left and 7, 6, 5 in a chain under its right: 4 levels."
              />
              <Quiz
                question="Do the two checks agree?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="12 is a correct right child of 5, so the local check passes. But 12 sits in 10’s left subtree, where every key must be below 10. The range check carries hi = 10 down and rejects it."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
