import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function GraphTraversalLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="graph-traversal.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'visiting now' },
          { swatch: 'bg-macro', label: 'waiting in the queue / stack' },
          { swatch: 'bg-micro', label: 'visited (with its order)' },
          { swatch: 'bg-neutral', label: 'not reached yet' },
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
              Graph traversal is one loop: take a node out of a container, visit it, put its unseen neighbours in.
              The container decides the order. A <Term>queue</Term> hands back the oldest node, so the search spreads
              out in rings around the start: <Term>breadth-first search</Term>. A <Term>stack</Term> hands back the
              newest, so the search keeps going deeper along one path before it backs up:{' '}
              <Term>depth-first search</Term>.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="Frontier">
                the queue or stack: nodes discovered but not yet visited. Its shape is the only difference between
                BFS and DFS.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Seen set">
                remembers which nodes are already handled. Without it, any cycle (A–B–D–F–E–C–A here) loops forever.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Adjacency list">
                <Code>{'{ A: [\'B\', \'C\'], … }'}</Code>: each node’s neighbours, in an order that decides ties. An
                undirected edge is listed from both ends.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Both visit every reachable node once and look at every edge once or twice: O(V + E).',
                'BFS visits nodes in order of hop count from the start, so the first time it reaches a node is along a shortest path (when every edge costs the same).',
                'DFS goes as deep as it can first. It suits cycle detection, topological order and “is there any path?” questions.',
                'An explicit stack pops the last neighbour pushed first; recursive DFS visits neighbours in list order. Same algorithm, mirrored order.',
                'Mark a node seen when it enters a BFS queue, so it is never queued twice.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="queue.shift() is O(n)">
                <Code>shift</Code> moves every remaining element down a slot. For a big graph use a head index (
                <Code>queue[head++]</Code>) or a ring buffer instead.
              </Trap>
              <Trap title="Recursion runs out of stack">
                Recursive DFS on a long path (a linked list of 100 000 nodes) throws{' '}
                <Code>RangeError: Maximum call stack size exceeded</Code>. The explicit stack version has no such limit.
              </Trap>
              <Trap title="Seen too late means duplicates">
                Marking a node seen only when it is visited lets it enter the frontier several times. The answer stays
                right, but the work grows: quiz 3 shifts five times for four nodes.
              </Trap>
              <Trap title="Unreachable nodes are never visited">
                A traversal only covers the start’s connected part. To cover the whole graph, loop over every node and
                start a new traversal from each one not yet seen.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="How many hops does BFS say T is from S, and in what order were nodes reached?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="S reaches A and B at distance 1. B is shifted before C and records T at distance 2. When C comes out later, T is already in dist, so the longer route (which would give 3) is never written."
              />
              <Quiz
                question="The same graph as the lesson, walked by recursion. What order comes out?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Recursion follows the first unseen neighbour immediately: A, then B, then D, then F. From F, E is unseen, and from E, C. The explicit stack gave A C E F D B because popping reverses the neighbour order."
              />
              <Quiz
                question="This BFS marks nodes seen only when they are visited. How many nodes are seen, and how many shifts happen?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="B and C are both visited before D, and both push D because D is not seen yet. D comes out twice: the first time it is visited, the second time it is skipped. Four nodes, five shifts."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
