import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function DebuggingSessionLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="debugging-session.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'in focus this step' },
          { swatch: 'bg-macro', label: 'in memory' },
          { swatch: 'bg-webapi', label: 'shows the bug' },
          { swatch: 'bg-micro', label: 'fixed, or a phase done' },
          { swatch: 'bg-neutral', label: 'shared template, frozen, or not yet' },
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
              Debugging is a loop of cheap experiments, not a hunt through the code for something that looks wrong.
              Each move produces evidence the next move can rely on: a <Term>reproduction</Term> that fails on demand,
              yes/no checks that shrink where the bug can be, a stack trace or log that names the code responsible, a
              fix at the place the bad state begins, and the original reproduction passing as <Term>proof</Term>. When
              someone, or an AI, hands you a fix, ask which of these five it came with.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="Reproduce, then narrow">
                fix the order of events until the bug happens every run. Then ask questions with one-word answers:
                <Code> a === b</Code>, a length, a count. Never change the code while you are still narrowing.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Make bad state loud">
                <Code>Object.freeze</Code>, an <Code>assert</Code>, a setter that throws, or a conditional{' '}
                <Code>console.trace()</Code> turn a silent corruption into an error with a stack trace that names the
                writer.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Fix at the source, prove with the repro">
                fix where the bad state is created, not where it shows. Then rerun the same reproduction; a new test
                that passes proves less.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'No fix before a reproduction: if you cannot make it fail, you cannot know you fixed it.',
                'Change one thing per experiment, and write down what each check answered.',
                'Spread and Object.assign copy one level: nested arrays and objects stay shared.',
                'Object.freeze is shallow too. Freeze the inner object you suspect, or use structuredClone to copy deeply.',
                'A fix is proved when the reproduction that failed now passes, run in the same order.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Tests that pass in the wrong order">
                A test that checks ben before ana adds anything passes even with the bug. Shared-state bugs depend on
                order, so the reproduction must keep the order the report describes.
              </Trap>
              <Trap title="Fixing where it shows">
                Clearing <Code>items</Code> in <Code>total()</Code> or before rendering hides this bug in one place and
                leaves DEFAULTS polluted for every other caller.
              </Trap>
              <Trap title="Freeze only in debugging, or in strict code">
                Pushing into a frozen array throws in any mode, but assigning a property of a frozen object only throws
                in strict mode (ES modules and classes are strict). In sloppy scripts the write is silently ignored.
              </Trap>
              <Trap title="What the console shows">
                The sample prints stack frame [2] trimmed to <Code>at fn · line N</Code>; frame [1] is the built-in{' '}
                <Code>Array.push</Code>. Run with Node 26.15.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="One copy is made with spread, the other with structuredClone. What does base look like afterwards?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="Spread copied the reference to tags, so pushing into a.tags changes base.tags. structuredClone copied meta deeply, so b.meta is a different object and base.meta.n stays 1."
              />
              <Quiz
                filename="predict.js"
                question="Would you approve this fix? After ana adds an item, how many items does ben's new cart have?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Object.freeze is shallow: DEFAULTS can't get new properties, but the items array inside it is still mutable and still shared by every cart. Reject it: give each cart its own array, as in fixed()."
              />
              <Quiz
                filename="predict.js"
                question="Both tests pass. Does that prove the bug is gone? What do the three lines print?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="ben was checked before ana pushed, so 'ben empty' was true at that moment. The shared array then got ana's book, and ben now holds 1 item. The tests ran in an order that hides the bug: reproduce in the reported order."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
