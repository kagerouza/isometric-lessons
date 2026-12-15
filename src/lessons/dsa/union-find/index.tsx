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

export default function UnionFindLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="union-find.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'find path being walked' },
          { swatch: 'bg-macro', label: 'machine; root height = group size' },
          { swatch: 'bg-micro', label: 're-pointed at the root / same group' },
          { swatch: 'bg-webapi', label: 'root that just went under' },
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
              <Term>Union-find</Term> (a disjoint-set forest) answers one question fast: are these two in the same
              group? Each group is a tree stored in a plain <Code>parent</Code> array, and the tree’s root names the
              group. <Code>find</Code> follows parent pointers to the root; <Code>union</Code> points one root at the
              other. Nothing ever lists a group’s members, which is why joining two groups of a million costs one write.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="Union by size">
                the root of the smaller tree goes under the larger one. A machine only gets one hop deeper when its
                group at least doubles, so no tree is deeper than log₂ n.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Path compression">
                after <Code>find</Code> reaches the root, point every machine on the path straight at it. The next{' '}
                <Code>find</Code> from any of them is one hop.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Hops">
                the cost of <Code>find</Code> is the number of parent pointers it follows. The sample counts them.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'With union by size and path compression, a sequence of m operations costs O(m α(n)); α, the inverse Ackermann function, is below 5 for any n you will meet.',
                'Union by size alone gives O(log n) per find. Neither trick: a chain, O(n) per find (quiz 1).',
                'The group count is n minus the successful unions; a union whose two roots are equal adds nothing.',
                'Use it when links only get added: friend circles, network segments, pixels of one colour, Kruskal’s minimum spanning tree. It cannot split a group again.',
                'For a single “is A connected to B?” on a fixed graph, a BFS or DFS is just as good. Union-find wins when links and questions interleave.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Comparing parents instead of roots">
                <Code>parent[a] === parent[b]</Code> is not “same group”: 7 and 3 had parents 6 and 2 and were linked
                all along. Always compare <Code>find(a) === find(b)</Code>.
              </Trap>
              <Trap title="Linking the machines instead of the roots">
                <Code>parent[b] = a</Code> cuts b out of its old tree and leaves the rest of that group behind. Find
                both roots first, then point one root at the other.
              </Trap>
              <Trap title="Recursive find on a long chain">
                The common one-line <Code>find</Code> is recursive. Before compression kicks in, a chain of 100 000 can
                overflow the call stack (see{' '}
                <LessonLink course="dsa" slug="recursion-memo">
                  Recursion and memoization
                </LessonLink>
                ). The two loops in the sample never do.
              </Trap>
              <Trap title="Compression changes the array">
                <Code>find</Code> writes to <Code>parent</Code>. If you print or copy the array to show the trees, do it
                before calling <Code>find</Code>, or expect flatter trees than the links built.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="union without size, linking 0-1, 1-2, … 4-5. What is the parent array, and how many hops does find(0) take?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="Each union points the root of the chain so far (always the newest element) at the next one: 0 → 1 → 2 → 3 → 4 → 5. find(0) walks the whole chain, 5 hops. With union by size, the single machine would have gone under the bigger tree every time."
              />
              <Quiz
                question="How many friend circles are there, and who is in one with 0?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="0-1 and 1-2 join three people; 3-4 joins two; 2-0 finds the same root and changes nothing; 5 knows nobody. Six people, three successful unions: three groups. 4 is in a different one."
              />
              <Quiz
                question="find(4) on a chain, with compression. How many hops, and what do the next three finds cost?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="4 → 3 → 2 → 1 → 0 is 4 hops, and the second loop points 4, 3 and 2 at 0 (1 already pointed there). After that, find(4), find(3) and find(2) are 1 hop each: 3."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
