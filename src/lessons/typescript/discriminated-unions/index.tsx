import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function DiscriminatedUnionsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="shapes.ts"
        steps={steps}
        outputTitle="tsc"
        legend={[
          { swatch: 'bg-macro', label: 'in s’s type here' },
          { swatch: 'bg-stack', label: 'picked by this case' },
          { swatch: 'bg-micro', label: 'handled, returned' },
          { swatch: 'bg-webapi', label: 'causes an error' },
          { swatch: 'bg-muted', label: 'excluded on this path' },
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
              A <Term>discriminated union</Term> is a union of object types that all share one property, the{' '}
              <Term>discriminant</Term>, whose type is a different literal in each variant. Checking that one property
              tells TypeScript which variant you hold, so it narrows the whole object, not just the property. Every{' '}
              <Code>return</Code> removes a variant from what is left, and <Code>never</Code> is what remains when you
              have handled them all.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="Discriminant">
                a property present in every variant, typed with a unique literal: <Code>kind: 'circle'</Code>,{' '}
                <Code>ok: true</Code>, <Code>type: 'click'</Code>.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Handled">
                a variant whose case returned. It cannot reach later cases or the default.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Exhaustiveness check">
                assigning what is left to <Code>never</Code>. It compiles only when nothing is left.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'The discriminant must be a literal type (string, number, boolean literal, or null/undefined) in every variant.',
                'switch on it, or compare it with === in an if: each branch narrows the object to the matching variants.',
                'Before narrowing, you can only read properties that every variant has.',
                'After all cases return, the leftover type is never; assigning it to a never variable proves it.',
                'A variant added later makes that assignment fail, and the error names the missing variant.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="A string field is not a discriminant">
                If one variant types <Code>kind</Code> as plain <Code>string</Code>, that variant could hold any tag,
                including <Code>'b'</Code>. Comparing <Code>kind</Code> then cannot rule it out, and narrowing quietly stops
                working.
              </Trap>
              <Trap title="An annotated return type is a weaker check">
                Without a default, a switch that misses a case falls off the end. With a return type that excludes{' '}
                <Code>undefined</Code>, tsc reports TS2366, but it doesn't say which case is missing. The never check
                does.
              </Trap>
              <Trap title="Destructure with care">
                After <Code>const {'{ kind, data }'} = s</Code>, checking <Code>kind === 'circle'</Code> narrows{' '}
                <Code>data</Code> too: TypeScript remembers they came from the same object. Destructure with{' '}
                <Code>let</Code> and that link is gone; <Code>data</Code> stays the union of every variant's type.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="A boolean discriminant: what is r on line 7?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="true and false are literal types, so ok works as a discriminant. The variant with ok: true returned on line 6; only the ok: false variant reaches line 7."
              />
              <Quiz
                question="One variant has kind: string. What happens?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="An A can have kind === 'b' too, because its kind is any string. The check cannot exclude A, so x stays A | B and b is not on every member."
              />
              <Quiz
                question="No default, no never: does it compile?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="'amber' has no case, so the function can reach its end and return undefined. The declared return type Light doesn't allow that. The error is on the signature, not on the missing case."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
