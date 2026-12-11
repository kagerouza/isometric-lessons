import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function AsConstSatisfiesLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="as-const-satisfies.ts"
        steps={steps}
        outputTitle="tsc"
        legend={[
          { swatch: 'bg-stack', label: 'being typed now' },
          { swatch: 'bg-macro', label: 'declared type' },
          { swatch: 'bg-micro', label: 'kept precise' },
          { swatch: 'bg-[#475569]', label: 'widened, literal lost' },
          { swatch: 'bg-webapi', label: 'error' },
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
              Every literal starts with its most precise type: <Code>'get'</Code> is the type <Code>"get"</Code>. Then
              TypeScript asks whether the place it lands could ever hold something else. If it could, the literal is{' '}
              <Term>widened</Term> to <Code>string</Code>. <Code>as const</Code> and <Code>satisfies</Code> are two ways
              of keeping the precise type while still getting checks.
            </p>
            <KeyList>
              <KeyItem swatch="bg-[#475569]" name="Widening">
                <Code>let</Code> variables and object properties are mutable, so their literals widen.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="as const">
                declares the value frozen: readonly properties, readonly tuples, literals kept all the way down.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="satisfies">
                checks the value against a type but leaves the inferred type in place. An annotation does the
                opposite: the variable's type becomes the annotation.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                <>
                  <Code>const x = 'a'</Code> is <Code>"a"</Code>; <Code>let x = 'a'</Code> is <Code>string</Code>.
                  Copying the const into a <Code>let</Code> widens it again.
                </>,
                <>
                  Object and array literals widen their contents, even when assigned to a <Code>const</Code>: the
                  binding is constant, the object is not.
                </>,
                <>
                  <Code>as const</Code> makes object properties <Code>readonly</Code>, turns arrays into{' '}
                  <Code>readonly</Code> tuples and stops all widening inside the expression.
                </>,
                <>
                  <Code>x: T = value</Code> checks the value and then types x as T. <Code>value satisfies T</Code> checks
                  the value and types x as the value's own inferred type.
                </>,
                <>
                  <Code>satisfies</Code> still runs the excess-property check, so misspelled keys inside the literal are
                  errors.
                </>,
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="satisfies alone doesn't freeze">
                A literal survives under <Code>satisfies</Code> only when the target type has a literal union there,
                like <Code>'get' | 'post'</Code>. Against plain <Code>string</Code> it widens as usual. Write{' '}
                <Code>as const satisfies T</Code> to get both.
              </Trap>
              <Trap title="as const is not Object.freeze">
                It only changes the type. The object is as mutable at runtime as any other; nothing stops plain
                JavaScript from writing to it.
              </Trap>
              <Trap title="Record<string, T> invents keys">
                Annotating with <Code>Record&lt;string, T&gt;</Code> tells TypeScript every string is a key, so typos
                read as T. Use <Code>satisfies</Code> to keep the real keys, or turn on{' '}
                <Code>noUncheckedIndexedAccess</Code> to at least get <Code>T | undefined</Code>.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="Copying a const: what are y and z?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="x has the literal type &quot;a&quot;. Assigning it to a let widens it, because y could be reassigned. Another const keeps it."
              />
              <Quiz
                question="A union from an array: what is Dir?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="as const makes dirs the tuple readonly [&quot;up&quot;, &quot;down&quot;]. Indexing it with number gives the union of its elements. Without as const it would be string[] and Dir would be string."
              />
              <Quiz
                question="satisfies with and without as const: what are m1 and m2?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="Theme's mode is plain string, so it gives no literal context and 'dark' widens in t1. In t2, as const stops the widening first, and satisfies only checks it."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
