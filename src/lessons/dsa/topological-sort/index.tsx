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

export default function TopologicalSortLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="topological-sort.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'task running now' },
          { swatch: 'bg-macro', label: 'waiting / ready queue' },
          { swatch: 'bg-micro', label: 'done, placed in order' },
          { swatch: 'bg-webapi', label: 'stuck on the cycle' },
          { swatch: 'bg-neutral', label: 'stuck behind the cycle' },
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
              A <Term>topological order</Term> lists the nodes of a directed graph so that every edge points forward:
              each task comes after everything it needs. <Term>Kahn’s algorithm</Term> finds one by counting. A task’s{' '}
              <Term>in-degree</Term> is how many tasks it still waits for; when it reaches 0 the task is ready. Run a
              ready task, lower the counts of the tasks waiting on it, repeat. It is a{' '}
              <LessonLink course="dsa" slug="graph-traversal">
                BFS
              </LessonLink>{' '}
              where a node may enter the queue only once all of its incoming edges are used up.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="In-degree">
                the count of unfinished dependencies. Computed once, then only ever lowered by one.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Ready queue">
                tasks at 0. Any of them may run next, which is why a graph can have many valid orders.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Cycle">
                if the queue empties while some counts are above 0, those tasks wait on each other in a loop. Follow one
                stuck dependency after another until a task repeats: that loop is the cycle to report.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Kahn’s algorithm is O(V + E): every task is queued once and every edge lowers one count once.',
                'A graph has a topological order if and only if it has no cycle. Fewer tasks in the order than in the graph means a cycle.',
                'Stuck is not the same as on the cycle: tasks that merely wait on a cycle are stuck too. Walk the stuck dependencies to name the actual loop.',
                'The DFS version pushes a task after visiting everything it needs (post-order). It needs a third state, “in progress”, to detect cycles.',
                'Package managers, bundlers, build tools and spreadsheets all run this: install order, module evaluation order, which cells to recalculate.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Edge direction decides everything">
                Here an edge goes from a dependency to the task that needs it. Build the edges the other way round and
                the same code prints the reverse order, which deploys before it tests. Name the maps after what they
                hold (<Code>need</Code>, <Code>unblocks</Code>) so the direction is visible.
              </Trap>
              <Trap title="ready.shift() is a queue on an array">
                <Code>shift</Code> moves every remaining element, so a huge graph pays O(n) per task (see{' '}
                <LessonLink course="dsa" slug="stacks-queues">
                  Stacks and queues
                </LessonLink>
                ). Read with an index, or use <Code>pop</Code>: Kahn works with any container, only the tie order
                changes.
              </Trap>
              <Trap title="A DFS that only tracks “seen” misses cycles">
                With one <Code>seen</Code> set (quiz 3), a cycle makes <Code>visit</Code> return early and still print
                an order. Mark nodes as in progress while their dependencies are visited; reaching an in-progress node
                is the cycle.
              </Trap>
              <Trap title="One valid order, not the only one">
                lint and types were both ready; the object’s key order decided which ran first. Don’t write tests that
                expect one specific order unless the code promises a tie-break.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="What order does Kahn’s algorithm print?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="lib and db need nothing, so they start in the queue in key order. lib frees ui (count 0) and lowers api to 1. db frees api. ui lowers app to 1, api lowers it to 0, and app runs last."
              />
              <Quiz
                question="Which tasks run, and which are stuck?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="a runs and frees e. b also needs d, d needs c, and c needs b: a cycle, so none of them reaches 0. f is stuck too, though it is not on the cycle: it waits for c."
              />
              <Quiz
                question="What does the DFS version print?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="visit('app') goes into ui, then lib. lib needs nothing and is pushed first, then ui. api finds lib already seen and is pushed, then app. Pushing a task after its dependencies gives the order directly."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
