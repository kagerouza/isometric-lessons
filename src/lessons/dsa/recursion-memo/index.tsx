import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function RecursionMemoLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="recursion-memo.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'running now' },
          { swatch: 'bg-macro', label: 'on the stack, waiting' },
          { swatch: 'bg-micro', label: 'returned / from memo' },
          { swatch: 'bg-webapi', label: 'repeated work' },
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
              A recursive function draws a <Term>call tree</Term>. Each call is a node, each call it makes is a child,
              and the <Term>call stack</Term> at any moment is the path from the root down to the node running now.
              Cost is the number of nodes in the tree. When the same subproblem appears in several branches, the tree
              repeats work, and a <Term>memo</Term> (a cache from input to answer) cuts every repeat down to a single
              lookup.
            </p>
            <KeyList>
              <KeyItem swatch="bg-micro" name="Base case">
                the input small enough to answer directly (<Code>n {'<'} 2</Code>). Without one, or if a call never
                reaches it, the recursion runs until the stack overflows.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Call stack">
                every call that has started but not returned. Its height is the depth of the tree, not its size:
                fib(25) makes 242,785 calls but never has more than 25 open at once.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Overlapping subproblems">
                the same input reached by different paths. fib(n − 1) and fib(n − 2) both need fib(n − 2), so the
                naive tree grows about 1.6× with every n.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Count the calls in the tree to get the cost: two calls per call, n levels deep, is exponential.',
                'A memo only helps when subproblems repeat. On a tree with no repeats it just costs memory.',
                'The memo must outlive a single call: keep it outside the function or pass the same one down.',
                'Look up the memo before recursing and write to it before returning.',
                'Memoized recursion is dynamic programming from the top down; a loop that fills a table is the same idea from the bottom up.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="A default parameter makes a new memo every call">
                <Code>{'function fib(n, memo = new Map())'}</Code> creates a fresh Map whenever the argument is left
                out, including in the recursive calls. Nothing is ever found, and the cost is the naive one.
              </Trap>
              <Trap title="The stack has a limit">
                V8 throws <Code>RangeError: Maximum call stack size exceeded</Code> after roughly ten thousand frames,
                depending on frame size. JavaScript engines do not perform tail-call elimination (only Safari does), so
                deep recursion over large inputs should become a loop.
              </Trap>
              <Trap title="Keys must identify the subproblem">
                With two or more inputs, the memo key must include all of them (<Code>{'`${i},${j}`'}</Code>). A key
                that leaves one out returns answers to a different question.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="What are fib(6) and the number of calls?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="fib(6) is 8. The naive tree has 2 × fib(7) − 1 = 25 nodes: each leaf is a fib(1) or fib(0), and there are fib(7) = 13 leaves and 12 inner calls."
              />
              <Quiz
                question="This fib has a memo. How many calls does fib(10) make?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The recursive calls pass only n, so each one gets a brand new Map from the default parameter. memo.has never finds anything, and the count is the naive 2 × fib(11) − 1 = 177. Passing memo down would make it 19."
              />
              <Quiz
                question="What do the two lines print?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="sum(1000) needs 1001 frames, well within the limit. sum(1e6) needs a million frames open at once and overflows the call stack, which V8 reports as a RangeError."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
