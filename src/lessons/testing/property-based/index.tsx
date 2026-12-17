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

export default function PropertyBasedLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="property-based.js"
        steps={steps}
        outputTitle="node --test"
        legend={[
          { swatch: 'bg-stack', label: 'the input being tried now' },
          { swatch: 'bg-macro', label: 'the rule / the original failing input' },
          { swatch: 'bg-micro', label: 'a check that told the truth' },
          { swatch: 'bg-webapi', label: 'a bug / a pass the code didn’t earn' },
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
              An example test checks one input you chose. A <Term>property</Term> is a rule that must hold for every
              input (“the shares add up to the bill”), and a property-based test checks it against hundreds of generated
              inputs. When one fails, the tool <Term>shrinks</Term> it: it tries smaller versions of the failing input
              and keeps any that still fail, until nothing smaller fails. You get the input that broke the rule and the
              simplest one that does.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="Examples you chose">
                100 among 4 and 90 among 3 divide evenly, so there is no leftover to lose. You picked inputs that avoid
                the bug without knowing it.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="The property">
                <Code>sum(split(c, n)) === c</Code>. It says nothing about how to split, only what must be true after.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="The generator">
                seeded, so every run tries the same inputs and a failure can be replayed. Run 1 is 382 cents among 8.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="The shrunk case">
                <Code>split(1, 2)</Code> returns <Code>[0, 0]</Code>. One cent, two people: the bug is obvious.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Look for rules, not answers: totals are preserved, decode(encode(x)) is x, sorting twice equals sorting once, output is never longer than input.',
                'Check several properties at once. Each one alone is easy to satisfy wrongly (an empty result has no negative parts).',
                'Seed the generator and print the seed, so a failure in CI can be replayed on your machine.',
                'Keep the shrunk failing input as an ordinary example test, so it stays fixed.',
                'Use properties next to examples, not instead: an example says what the answer is, a property says what any answer must satisfy.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="The real tool">
                fast-check (<Code>fc.assert(fc.property(fc.integer(), …))</Code>) generates, shrinks, prints the seed
                and the path to replay a failure, and works with node:test, Jest and Vitest. The sample’s generator and
                shrinker are a few lines that do the same in miniature.
              </Trap>
              <Trap title="A property that restates the code proves nothing">
                Checking that <Code>split(c, n)</Code> equals <Code>Array(n).fill(Math.floor(c / n))</Code> just repeats
                the bug. Like{' '}
                <LessonLink course="testing" slug="tests-that-cannot-fail">
                  an expected value computed with the code under test
                </LessonLink>
                , it can’t fail.
              </Trap>
              <Trap title="Narrow generators hide bugs">
                A generator that only makes multiples of n (quiz 1) or only small arrays may never reach the input that
                fails. Let it make everything the function accepts, including 0 and empty.
              </Trap>
              <Trap title="Random without a seed is a flaky test">
                An unseeded property test can pass today and fail tomorrow on the same code, and you can’t reproduce it.
                Real tools record the seed for you; print it if you roll your own.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this test? It tries 100 random bills. What does the runner print?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="It passes, on the same buggy split(). The generator makes cents as n × something, so every bill divides evenly and there is never a leftover. Generate cents and n independently."
              />
              <Quiz
                filename="predict.js"
                question="This property checks that [...a].sort() comes back in order. What is the smallest failing case?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="sort() with no compare function compares as strings, and '16' comes before '2'. Shrinking dropped and halved numbers until [16, 2] was all that was left: halving 16 to 8 would sort correctly. Use sort((x, y) => x - y)."
              />
              <Quiz
                filename="predict.js"
                question="Three properties over every bill from 0 to 20 cents and 1 to 5 people. Which hold?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="The first two hold for the buggy code: there is one share per person and none is negative. Only the sum catches the bug, and the first failure in order is 1 cent between 2: the parts add up to 0, not 1 (Node 26 adds that comparison to the message). Each property alone is a weak test; together they describe the function."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
