import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function StacksQueuesLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="stacks-queues.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'value read or written now / head' },
          { swatch: 'bg-macro', label: 'stored value' },
          { swatch: 'bg-webapi', label: 'moved (the cost)' },
          { swatch: 'bg-neutral', label: 'already taken' },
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
              An array is a row of numbered slots that must start at index 0. Changing the <em>end</em> of the row
              is cheap: nothing else has to change its number. Changing the <em>front</em> renumbers everything
              behind it. A <Term>stack</Term> (last in, first out) only touches the end, so it is free. A{' '}
              <Term>queue</Term> (first in, first out) removes from the front, so on a plain array every removal
              moves the rest, unless you stop moving values and move an index instead.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="Stack">
                <Code>push</Code> and <Code>pop</Code> on the same end. Undo history, the call stack, matching
                brackets, depth-first search.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Queue with shift()">
                correct but O(n) per removal: every value behind slot 0 moves down by one.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Ring buffer">
                fixed slots plus <Code>head</Code> and <Code>count</Code>. Removing moves the head; adding writes at{' '}
                <Code>(head + count) % size</Code>, wrapping to the start. Both are O(1).
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'push and pop are O(1) (amortised: the array occasionally grows its storage).',
                'shift and unshift are O(n): the spec moves every other element one index.',
                'A queue needs a head index: a ring buffer, or an array plus a head pointer that you compact now and then.',
                'In a ring buffer, the oldest value is at head, not at index 0. Read in order from head, wrapping with % size.',
                'A full ring buffer must either refuse the push, overwrite the oldest value, or grow into a bigger buffer and copy once.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="V8 sometimes hides the cost">
                For small arrays V8 can move the array’s start instead of its elements, so <Code>shift()</Code>{' '}
                looks free in a quick test. Large arrays still copy: in one run on this machine, 1,000 shifts took
                about 0.05 ms at 10,000 elements and about 280 ms at 400,000.
              </Trap>
              <Trap title="unshift has the same problem">
                Adding at the front moves every element up by one. Building a list with <Code>unshift</Code> in a
                loop is O(n²); <Code>push</Code> then <Code>reverse()</Code> once is O(n).
              </Trap>
              <Trap title="A ring buffer can fill up">
                With every slot taken, <Code>(head + count) % size</Code> lands on <Code>head</Code> and would
                overwrite the oldest value. Check <Code>count === size</Code> before writing, or grow.
              </Trap>
              <Trap title="This sample counts its own moves">
                The <Code>shift</Code> in the sample is written by hand so its moves can be counted. The built-in{' '}
                <Code>Array.prototype.shift</Code> is specified the same way.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="Which strings are balanced?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="Every closing bracket must match the most recent unmatched opening one, which is exactly what pop returns. In '([)]' the ')' pops '[' and fails. In '((' nothing fails along the way, but the stack is not empty at the end."
              />
              <Quiz
                question="Draining a five-item queue with shift: how many moves in total?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The shifts move 4, 3, 2, 1 and 0 values: 10 in total. For n items that is n(n − 1) / 2, so draining a queue built on shift is O(n²)."
              />
              <Quiz
                question="What do the slots look like, and in what order do the values come out?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="After two shifts head is 2 and only 3 is left. push(4) writes at (2 + 1) % 3 = 0 and push(5) at (2 + 2) % 3 = 1, so the slots read 4 5 3. The queue reads from head: 3, then 4, then 5."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
