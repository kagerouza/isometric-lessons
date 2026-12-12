import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function BacktrackingLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="backtracking.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'just chosen' },
          { swatch: 'bg-macro', label: 'on the path / unused' },
          { swatch: 'bg-micro', label: 'solution' },
          { swatch: 'bg-webapi', label: 'dead end' },
          { swatch: 'bg-neutral', label: 'rejected' },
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
              <Term>Backtracking</Term> searches a tree of partial answers without ever building the tree. There is
              one <Code>path</Code>: each recursive call adds one choice to it, explores everything that can follow,
              then takes the choice back off. Going down the tree is <Code>push</Code>, coming back up is{' '}
              <Code>pop</Code>, and a check before each push cuts off whole branches that can never lead to an
              answer.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="Choose">
                add one candidate to the partial answer and record that it is taken (<Code>path.push</Code>,{' '}
                <Code>used.add</Code>).
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Explore">
                recurse to fill the next slot. When the path is complete, report it; the call stack remembers where
                every loop left off.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Undo">
                take back exactly what choose did (<Code>path.pop</Code>, <Code>used.delete</Code>) so the next
                candidate starts from the same state. A dead end is a call where no candidate passed the check.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Every undo must mirror its choose exactly. Anything changed before the recursive call is restored after it.',
                'Check as early as possible: rejecting a candidate before recursing removes its whole subtree.',
                'The worst case is still exponential (n! orders, 2ⁿ subsets); pruning changes how much of that you visit, not the bound.',
                'Recursion depth equals the path length, so the call stack stays small even when the tree is huge.',
                'When you store a solution, store a copy ([...path]); the path itself keeps changing.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Pushing the path, not a copy">
                <Code>results.push(path)</Code> stores a reference to the one shared array. Every undo empties it, so
                at the end every stored “solution” is the same empty array. Push <Code>[...path]</Code>.
              </Trap>
              <Trap title="A half-undo hides solutions">
                Forget <Code>used.delete(n)</Code> and the numbers stay marked as taken after you back out. The search
                still runs without an error; it just finds one answer instead of all of them.
              </Trap>
              <Trap title="Sort first, then break">
                If candidates are sorted, the first one that is too big means all later ones are too, so you can{' '}
                <Code>break</Code> instead of <Code>continue</Code>. That only works when the order is guaranteed.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="The undo forgets used.delete(n). What does it print?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="The first descent places 1, 2, 3 and prints 123. On the way back the numbers are popped off path but stay in used, so every later candidate is skipped and no other order is ever built."
              />
              <Quiz
                question="It collects every pair from 1..3. What ends up in results?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="All three pairs were found, but results holds the same path array three times. By the end every push has been undone, so all three entries show the one array, now empty. Store [...path] instead."
              />
              <Quiz
                question="Find subsets that sum to 5, without and with the break. How many calls does each make?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="Both find 1+4 and 2+3. Without the check the search keeps extending sums that already overshoot, such as 1+2+3. Because nums is sorted, the break drops a number and every larger one at once: 9 calls instead of 15."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
