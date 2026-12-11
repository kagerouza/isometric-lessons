import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function StructuralTypingLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="shapes.ts"
        steps={steps}
        outputTitle="tsc"
        legend={[
          { swatch: 'bg-stack', label: 'being checked' },
          { swatch: 'bg-macro', label: 'required by the target' },
          { swatch: 'bg-micro', label: 'matched, assignable' },
          { swatch: 'bg-webapi', label: 'error' },
          { swatch: 'bg-muted', label: 'ignored or optional' },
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
              TypeScript compares <Term>shapes, not names</Term>. A target type is a list of requirements; a source fits
              when it meets every one of them. Where the source came from, which interface it was declared with, and
              whether it has more than asked for do not matter. That is <Term>structural typing</Term>, and it matches how
              JavaScript code actually uses objects: by reading properties.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="Requirements">
                every required property of the target must exist in the source with an assignable type.
              </KeyItem>
              <KeyItem swatch="bg-muted" name="Extras">
                properties the target doesn't mention are ignored, unless the source is a fresh object literal.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Excess property check">
                a separate lint-like rule for object literals written straight into a typed spot. It catches typos, not
                type mismatches.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Two types with the same properties are interchangeable, whatever they are called.',
                'A source may have more properties than the target; a value assigned from a variable keeps its extras silently.',
                'An object literal assigned directly to a typed variable, parameter or return gets the excess property check.',
                'An optional property may be absent; if present, its type must match.',
                'A function with fewer parameters fits a type with more: the extra arguments are just ignored. One with more required parameters does not fit.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="The excess check disappears through a variable">
                Move the literal into a <Code>const</Code> first and the typo is no longer caught, because the variable is
                not fresh any more. Prefer writing config objects inline where the type is known, or use{' '}
                <Code>satisfies</Code>.
              </Trap>
              <Trap title="All-optional types are weak types">
                If every property of the target is optional, TypeScript adds a weak type check: the source must share at
                least one property with it, even from a variable. That is what catches <Code>{'{ verbos: true }'}</Code>.
              </Trap>
              <Trap title="Names do not protect you">
                A <Code>UserId</Code> and an <Code>OrderId</Code> declared as <Code>string</Code> are the same type. If you
                need them distinct, see branded types later in the course.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="Classes are structural too: which line errors?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="A Cat has a string name, which is all Dog asks for, so line 4 compiles. Line 5 is a fresh object literal with a property Dog doesn't declare, so the excess property check fires."
              />
              <Quiz
                question="A typo, twice: what does tsc report?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Line 4 is a fresh literal, so the excess property check catches verbos. Line 6 passes a variable, which skips that check, but Opts has only optional properties: a weak type. A value sharing none of its properties is rejected with TS2559."
              />
              <Quiz
                question="Callback parameters: which assignments fail?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="a ignores the number it is given, which is fine. b needs a second argument that a Cb caller never passes. c expects a string where callers pass a number."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
