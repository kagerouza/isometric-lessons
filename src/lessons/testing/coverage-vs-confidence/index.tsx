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

export default function CoverageVsConfidenceLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="coverage-vs-confidence.js"
        steps={steps}
        outputTitle="node --test"
        legend={[
          { swatch: 'bg-stack', label: 'running now' },
          { swatch: 'bg-macro', label: 'a value the test is holding' },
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
              A coverage tool records which lines and branches ran while the tests ran. It cannot see whether anything
              was checked. <Term>100% coverage</Term> means every line was executed at least once, so a line with no
              coverage is definitely untested, but a covered line may still be untested in every way that matters. To
              measure what the tests check, change the code on purpose and see whether a test fails. That is{' '}
              <Term>mutation testing</Term>: each small change is a mutant, a failing test kills it, and a mutant that
              survives marks behaviour nothing pins down.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="Covered but unchecked">
                the weak suite runs both branches of <Code>shipping()</Code> and never asks about 50, where the rule
                changes. Coverage reports 100%; the bug ships.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="A killed mutant">
                a change that makes a test fail. <Code>always 5</Code> and{' '}
                <Code>
                  {'>'} to {'<'}
                </Code>{' '}
                are killed: the suite would notice those bugs.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="A surviving mutant">
                <Code>
                  {'>'} to {'>='}
                </Code>{' '}
                changes the behaviour and no test fails. The suite cannot tell the two apart, so whichever the code has
                is a guess.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="The fix">
                test the value where behaviour changes and the one just before it (50 and 49). The surviving mutant told
                you where to look.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Read coverage as a list of what is definitely untested, never as a score of how well tested something is.',
                'For a line you care about, ask: if this were wrong, which test would fail? If you cannot name one, it is not tested.',
                'Flip a comparison, delete a line, change a constant: if the suite stays green, add the test that would have caught it.',
                'Every boundary needs two tests: the first value on each side.',
                'Don’t write tests to raise the number. A test that only executes code adds coverage and no safety.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="The real tools">
                Node prints line, branch and function coverage with{' '}
                <Code>node --test --experimental-test-coverage</Code>; c8 and Istanbul (behind Jest and Vitest’s{' '}
                <Code>--coverage</Code>) do the same. Stryker runs mutation testing for JavaScript. The sample models
                both with a set of branch names and three hand-written mutants.
              </Trap>
              <Trap title="Branch coverage hides boundaries">
                <Code>if (total {'>'} 50)</Code> has two branches, and two inputs cover both. Nothing in a coverage
                report says which side 50 is on. Off-by-one bugs live exactly there.
              </Trap>
              <Trap title="A coverage gate rewards bad tests">
                A pull request that must keep coverage at 90% gets tests that call functions and assert nothing, or
                assert that a function returned something. AI-written tests often look like this. Look at the asserts,
                not the percentage.
              </Trap>
              <Trap title="Assertions that can’t fail cover lines too">
                A test whose check never runs still executes the code and counts toward coverage. See{' '}
                <LessonLink course="testing" slug="tests-that-cannot-fail">
                  tests that can’t fail
                </LessonLink>
                .
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this test? It brings discount() to 100% coverage. What does the runner print?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="It passes, and it should not be approved: it calls discount() twice and never looks at the result, so total - 0.1 instead of total * 0.9 goes unnoticed. Assert the values: 150 → 135, 50 → 50, and 100 → 90 at the boundary."
              />
              <Quiz
                filename="predict.js"
                question="Two cases test isAdult(). Which mutants does the suite kill?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Only always true dies, because 5 gives the wrong answer. Ages 30 and 5 are far from the boundary, so >= vs > and 18 vs 19 both survive. Add 18 (true) and 17 (false) and every mutant dies."
              />
              <Quiz
                filename="predict.js"
                question="check() runs every line of fee(). How many of the three versions pass it?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="All three. check() asks only whether the result is a number, so a fee that is always 0 or always 5 passes as well as the real one. Full coverage, no mutant killed: the test proves the function returns."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
