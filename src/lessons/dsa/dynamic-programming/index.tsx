import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function DynamicProgrammingLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="dynamic-programming.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'cell being filled / winning coin' },
          { swatch: 'bg-macro', label: 'solved cell' },
          { swatch: 'bg-micro', label: 'the answer’s coins' },
          { swatch: 'bg-webapi', label: 'greedy’s answer' },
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
              <Term>Dynamic programming</Term> is for problems whose answer is built from answers to smaller versions
              of the same problem, where those smaller versions repeat. Instead of solving them again and again, you
              solve each one once and write it in a table. A cell never needs anything except cells that are already
              filled, so filling the table from the smallest end means every lookup is a hit.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="State">
                what one cell means, in words: <Code>best[a]</Code> is the fewest coins that pay exactly{' '}
                <Code>a</Code>. Get this sentence right and the rest follows.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Transition">
                how a cell is built from smaller ones: try each coin as the last one, so{' '}
                <Code>best[a] = min(best[a − c] + 1)</Code>. Record which choice won if you need the answer, not
                just its size.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Base and order">
                <Code>best[0] = 0</Code>, then fill upward so every <Code>a − c</Code> is ready before{' '}
                <Code>a</Code> needs it. Walk back through the recorded choices to rebuild the answer.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Cost = number of cells × work per cell. Here 6 cells × up to 3 coins: O(amount × coins).',
                'A table filled bottom-up and memoized recursion (top-down) compute the same cells; the loop skips the call stack and cells nobody asks for are the only difference.',
                'Greedy is only correct when you can prove the locally best choice is always part of a best answer. For coins 1, 3, 4 it is not.',
                'If a cell only reads the last few cells, keep only those: climbing stairs needs two variables, not an array.',
                'Store the choice (pick[a]) next to the value when you need the actual answer, not only its size.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Infinity is your friend for “impossible”">
                Start each cell at <Code>Infinity</Code>. <Code>Infinity + 1</Code> is still <Code>Infinity</Code>,
                so impossible amounts never win a <Code>min</Code> and stay marked impossible. Starting at{' '}
                <Code>0</Code> or <Code>-1</Code> silently breaks the comparisons.
              </Trap>
              <Trap title="Loop order changes what you count">
                Counting ways to pay: coins in the outer loop counts combinations (1 + 2 once), amounts in the outer
                loop counts orderings (1 + 2 and 2 + 1). Both are valid tables; they answer different questions.
              </Trap>
              <Trap title="Ties keep the first winner">
                The sample uses a strict <Code>&lt;</Code>, so on a tie the earlier coin stays the pick. The count is
                the same either way, but the coins you print can differ.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="How many coins does greedy use for 11, and how many does the table say?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="Greedy takes 9, then has to pay 2 with 1 + 1: three coins. The table finds 5 + 6, two coins, because best[11] tries every coin as the last one and reads the solved cells best[10], best[6], best[5] and best[2]."
              />
              <Quiz
                question="Same coins, same amount, two loop orders. What do they count?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="With coins outside, each coin is added in a fixed order, so 4 = 1+1+1+1, 1+1+2, 2+2: three combinations. With amounts outside, every coin can come last at every amount, so 1+1+2, 1+2+1 and 2+1+1 all count: five orderings."
              />
              <Quiz
                question="Coins 2 and 5. What does the table hold for 0 to 4, and can an impossible cell win?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="1 and 3 cannot be paid with 2s and 5s, so they stay Infinity. Infinity + 1 is Infinity, and Infinity < Infinity is false, so an impossible cell can never pass itself off as a real answer."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
