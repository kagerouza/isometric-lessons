import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function DijkstraLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="dijkstra.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'settling / relaxing now' },
          { swatch: 'bg-macro', label: 'tentative distance / queued' },
          { swatch: 'bg-micro', label: 'settled: final' },
          { swatch: 'bg-neutral', label: 'unreached / stale entry' },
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
              <Term>Dijkstra’s algorithm</Term> is BFS with a <Term>priority queue</Term> instead of a plain queue.
              Every node has a best-known distance. The queue always hands back the closest node that is not settled
              yet, and that node’s distance becomes final. Then its edges are <Term>relaxed</Term>: for each
              neighbour, “is going through here cheaper than what we had?” If yes, write the new distance and queue
              the neighbour again.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="Tentative distance">
                the best route found so far. It can only go down, and it may change several times before the node is
                settled.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Settled">
                taken out of the queue as the smallest entry. With non-negative weights, no later route can beat it.
              </KeyItem>
              <KeyItem swatch="bg-neutral" name="Stale entry">
                an older, larger distance for a node that has since improved. Instead of searching the queue to delete
                it, the loop skips it when it comes out (lazy deletion).
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'All edge weights must be 0 or more. One negative edge can make a settled distance wrong.',
                'With a binary heap as the priority queue, the cost is O((V + E) log V). This sample sorts the whole array before every shift, which is simpler but much slower.',
                'Each improvement pushes a new entry, so the queue can hold one entry per edge, not per node.',
                'Record the previous node whenever a distance improves, and you can walk back from any node to rebuild its path.',
                'To find one target, stop as soon as it is settled: everything after that is work for other nodes.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="sort() without a compare function">
                <Code>pq.sort()</Code> converts entries to strings, so <Code>[10, &apos;A&apos;]</Code> sorts before{' '}
                <Code>[9, &apos;B&apos;]</Code>. The algorithm still runs, but settles nodes in the wrong order and
                reports wrong distances (quiz 3).
              </Trap>
              <Trap title="Fewest hops is not cheapest">
                S → B → T is two edges for 7; S → B → A → T is three edges for 4. Plain BFS would answer the first.
              </Trap>
              <Trap title="Negative weights need another algorithm">
                Bellman–Ford handles negative edges (and detects negative cycles) by relaxing every edge V − 1 times:
                O(V × E).
              </Trap>
              <Trap title="JavaScript has no built-in heap">
                For large graphs, write a small binary heap (the heaps lesson builds one) instead of sorting an array
                on every step.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="One edge has a negative weight. What does dijkstra return?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="A is settled at 2 and relaxes A → T, so T gets 3. Only later is B settled at 5, and B → A gives 5 − 4 = 1. dist.A is overwritten with 1, but A is already done, so its new entry is skipped and T is never updated to the true 2."
              />
              <Quiz
                question="How many entries are shifted out of the queue, how many of them are stale, and what is dist.A?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="S pushes [10, A] and [1, B]. B pushes [2, C], and C finds A for 3 and pushes [3, A]. The pops are S, B, C, A at 3, then the stale [10, A]: five pops, one stale."
              />
              <Quiz
                question="The compare function is missing. In what order are nodes settled, and what are dist.A and dist.T?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="Without a compare function, sort compares strings: '10,A' < '9,B' because '1' < '9'. A is settled at 10 and gives T 11, and '11,T' also sorts before '9,B'. When B finally comes out, it lowers dist.A to 9, but A and T are already settled, so T stays 11 instead of 10."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
