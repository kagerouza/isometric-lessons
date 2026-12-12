import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function ArraysMemoryLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="arrays-memory.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'value written now' },
          { swatch: 'bg-macro', label: 'slot in use / stored value' },
          { swatch: 'bg-webapi', label: 'shifted (a move)' },
          { swatch: 'bg-micro', label: 'read by index' },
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
              An array is a row of equal <Term>slots</Term> in one piece of memory. Because the slots are the same size
              and back to back, slot i is at <Code>start + i × size</Code>: reading or writing any index is one jump.
              The price is that the row cannot stretch in the middle. To insert or remove anywhere but the end, every
              value after that point has to be copied one slot along.
            </p>
            <KeyList>
              <KeyItem swatch="bg-micro" name="O(1)">
                <Code>arr[i]</Code>, <Code>arr[i] = x</Code>, <Code>push</Code>, <Code>pop</Code>,{' '}
                <Code>length</Code>. They touch one slot at the end or at a known index.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="O(n)">
                <Code>unshift</Code>, <Code>shift</Code>, <Code>splice</Code> near the front,{' '}
                <Code>indexOf</Code>, <Code>includes</Code>. They shift or scan up to every element.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Capacity">
                the engine keeps some spare slots past <Code>length</Code>, so most pushes need no copy. When the spare
                room runs out it allocates a bigger block and copies everything over, about 1.5 times larger in V8.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Index access is O(1): an address computed from the index, not a search.',
                'Inserting or removing at position i moves every element after i: O(n − i).',
                'push and pop are O(1) on average; the occasional grow-and-copy is spread over many pushes (amortised).',
                'Need to add at the front a lot? Push and reverse once at the end, or use a queue built for it (next lessons).',
                'Searching an unsorted array by value (indexOf, includes, find) is O(n) whatever the engine does.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="JS arrays are not raw memory">
                V8 stores small integers, doubles and other values in different <Term>elements kinds</Term>, and an
                array with holes or huge gaps can fall back to a dictionary. The slot model holds for normal, dense
                arrays, which is what you should write.
              </Trap>
              <Trap title="Writing past the end leaves holes">
                <Code>a[5] = 6</Code> on a three-element array makes indexes 3 and 4 holes, not <Code>undefined</Code>{' '}
                values. <Code>indexOf(undefined)</Code> skips holes, <Code>includes(undefined)</Code> does not.
              </Trap>
              <Trap title="shift in a loop is quadratic">
                <Code>while (queue.length) queue.shift()</Code> moves the whole remaining array on every call: n
                shifts of up to n moves. The stacks and queues lesson fixes it with a head index.
              </Trap>
              <Trap title="What the sample simplifies">
                <Code>mem</Code> is itself a JavaScript array, used here only through index writes and{' '}
                <Code>length</Code> so the moves are visible. The engine does the same copying in native code, which is
                faster per move but still one move per element.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="What do the four lines print?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="Writing index 5 sets length to 6 and leaves slots 3 and 4 as holes. indexOf skips holes, so it finds nothing: -1. includes treats a hole as undefined, so it says true."
              />
              <Quiz
                question="Five values inserted at the front. How many moves in total?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Each insert shifts everything already there: 0 + 1 + 2 + 3 + 4 = 10. For n values that is n(n−1)/2, O(n²) to build the array. Pushing all five and reversing once costs 5 writes and one O(n) pass."
              />
              <Quiz
                question="What does a look like, and what is a[3]?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="Setting length to 2 cuts off z and w. push writes at slot length, which is now 2, so v lands where z was, and slot 3 no longer exists."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
