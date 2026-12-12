import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function LinkedListsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="linked-lists.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'node or pointer written now / cursor' },
          { swatch: 'bg-macro', label: 'node in the heap' },
          { swatch: 'bg-micro', label: 'returned by at()' },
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
              A <Term>linked list</Term> is a chain of small objects. Each <Term>node</Term> holds a value and a
              pointer to the next node; the list itself is just a pointer to the first one, the <Term>head</Term>. Order
              lives in the pointers, not in memory, so changing the order means rewriting a pointer or two. The cost
              is that nothing knows where node i is: the only way there is to start at the head and follow i arrows.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="Pointer writes">
                prepend, insert after a node you hold, remove the node after it: one or two writes, O(1), whatever
                the length.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Walks">
                reading position i, finding a value, reaching the last node: start at head and hop. O(n).
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Nodes in the heap">
                each node is a separate allocation wherever there was room. Following a pointer is a jump to an
                unrelated address.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Prepend and remove-first are O(1): a linked list is a natural stack, and with a tail pointer a natural queue.',
                'Insert or remove after a node you already hold is O(1). Finding that node first is O(n).',
                'Index access is O(n): at(i) takes i hops.',
                'Without a pointer back (a doubly linked list), removing a node needs its predecessor, which means walking from the head.',
                'Always write the new node’s next before re-pointing the old one, or the rest of the list is lost.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Big-O says lists, the cache says arrays">
                Array slots sit side by side, so the CPU fetches several at once. List nodes are scattered, so each hop
                can be a cache miss. For most JavaScript code, an array beats a linked list even where Big-O favours
                the list.
              </Trap>
              <Trap title="Lost tails">
                <Code>b.next = c</Code> before <Code>c.next = b.next</Code> makes c point at itself, and d is gone. The
                sample avoids it by passing the old next into the constructor.
              </Trap>
              <Trap title="Nodes can be shared">
                Two lists can point at the same tail node. Change it through one list and the other sees it: nodes
                are objects, shared by reference.
              </Trap>
              <Trap title="Where they really show up">
                LRU caches (a Map plus a doubly linked list, so any entry can move to the front in O(1)), and immutable lists, where
                prepending shares the whole old list instead of copying it.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="What does the last line print?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="reverse flips every next pointer in one pass. The new head is the old last node, 3, followed by 2. list still points at node 1, which is now the end of the list, so its next is null."
              />
              <Quiz
                question="Two lists share a node. What prints?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="a.next and b.next hold the same object, so the change through tail shows in both lists, and === compares the reference: true."
              />
              <Quiz
                question="Remove the last node twice from 1 → 2 → 3 → 4 → 5. How many hops?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="To drop the last node you need the one before it, and only a walk from head finds it: 3 hops in a list of five, 2 in a list of four. Removing from the front would have taken none."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
