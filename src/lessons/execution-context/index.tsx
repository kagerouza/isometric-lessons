import { LessonPlayer } from '../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../components/Prose'
import { Quiz } from '../../components/Quiz'
import { useLang } from '../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function ExecutionContextLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="execution-context.js"
        steps={steps}
        legend={[
          { swatch: 'bg-stack', label: 'running context' },
          { swatch: 'bg-webapi', label: 'uninitialized (TDZ)' },
          { swatch: 'bg-macro', label: 'undefined' },
          { swatch: 'bg-micro', label: 'has a value' },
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
            Every time code starts running (the whole script, or one function call) the engine creates an{' '}
            <Term>execution context</Term> and pushes it on the call stack. A context has an{' '}
            <Term>environment record</Term> that maps names to values, a link to its outer record, and a value for{' '}
            <Code>this</Code>. Setting it up happens in two passes.
          </p>
          <KeyList>
            <KeyItem swatch="bg-stack" name="Creation phase">
              the engine scans the scope for declarations and creates a binding for each one before any line runs.
            </KeyItem>
            <KeyItem swatch="bg-macro" name="var">
              created and set to <Code>undefined</Code>. The <Code>= value</Code> part waits for its line.
            </KeyItem>
            <KeyItem swatch="bg-micro" name="function declarations">
              created and bound to the finished function, so they can be called above the line they are written on.
            </KeyItem>
            <KeyItem swatch="bg-webapi" name="let, const, class">
              created but left uninitialized. Reading or writing them before their line throws a{' '}
              <Code>ReferenceError</Code>. That window is the <Term>temporal dead zone</Term>.
            </KeyItem>
          </KeyList>
          <p className="mt-6">
            Then the <Term>execution phase</Term> runs the code top to bottom, filling in values as assignments and{' '}
            <Code>let</Code>/<Code>const</Code> lines run. The sample behaves the same as a classic script, in strict mode,
            and as an ES module.
          </p>
        </Section>

        <Section title="The rules">
          <Rules
            items={[
              'Each call creates a new execution context and a new environment record, and runs its own creation phase.',
              'Declarations are bound before any code in their scope runs. Only the assignments wait for their line.',
              'var is function-scoped and starts as undefined. let and const are block-scoped and start uninitialized.',
              'A function expression assigned to a var (var f = function () {}) is hoisted as a var: f is undefined until the line runs.',
              'The TDZ is about time, not position: a function may read a let declared below it, as long as it is called after that line has run.',
            ]}
          />
        </Section>

        <Section title="Traps worth knowing">
          <Traps>
            <Trap title="A local var shadows from the very first line">
              If a function declares <Code>var x</Code> anywhere in its body, every <Code>x</Code> in that function means
              the local one, including reads above the declaration. They see <Code>undefined</Code>, not the outer value.
            </Trap>
            <Trap title="typeof is not safe in the TDZ">
              <Code>typeof undeclaredName</Code> returns <Code>'undefined'</Code>, but <Code>typeof</Code> on a{' '}
              <Code>let</Code> that is still in its TDZ throws.
            </Trap>
            <Trap title='"is not defined" vs "before initialization"'>
              The first means no binding exists anywhere on the scope chain. The second means the binding exists but its
              line has not run yet. The error message tells you which problem you have.
            </Trap>
          </Traps>
        </Section>

        <Section title="Check yourself">
          <div className="space-y-8">
            <Quiz
              question="Shadowed by a hoisted var: what is printed?"
              code={quizzes[0].code}
              answer={quizzes[0].answer}
              explanation="show's creation phase creates its own x set to undefined. The lookup on line 3 finds that local x first and never reaches the outer one."
            />
            <Quiz
              question="Declaration vs expression: what does this print?"
              code={quizzes[1].code}
              answer={quizzes[1].answer}
              explanation="hoisted is a function declaration, bound to the function in the creation phase. notYet is a var: it exists but holds undefined until line 3 assigns the function."
            />
            <Quiz
              question="A block with its own let: what is logged?"
              code={quizzes[2].code}
              answer={quizzes[2].answer}
              explanation="The block's own n is created when the block is entered and shadows the outer n. It is still in its TDZ on line 3, so even typeof throws."
            />
          </div>
        </Section>
      </Article>
      )}
    </>
  )
}
