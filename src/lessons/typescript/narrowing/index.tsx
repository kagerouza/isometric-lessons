import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function NarrowingLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="narrowing.ts"
        steps={steps}
        outputTitle="tsc"
        legend={[
          { swatch: 'bg-macro', label: 'in x’s type here' },
          { swatch: 'bg-stack', label: 'matched by the check' },
          { swatch: 'bg-micro', label: 'handled, returned' },
          { swatch: 'bg-webapi', label: 'causes an error' },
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
              A variable doesn't have one type for its whole life. TypeScript runs a <Term>control flow analysis</Term>:
              it follows every path through the function and, at each line, keeps the set of types that can still reach
              it. A check shrinks the set on each branch; a <Code>return</Code> or <Code>throw</Code> removes what it
              handled from everything after it.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="Declared type">
                the widest the variable can ever be: <Code>string | number | null</Code>.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Narrowed type">
                what it is at one particular line, after the checks above it. This is what your editor shows on hover.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Handled">
                a member that left through a return or throw. It can't reach later lines, so it is gone from their type.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'typeof, instanceof, in, === / !== against a literal, and truthiness checks all narrow.',
                'In the true branch the type keeps only members that can pass the check; the else branch keeps the rest.',
                'After an if whose branch always returns or throws, the handled members are removed for the rest of the block.',
                'A property access or method call must be valid for every member left. If one member fails, it is an error.',
                'Narrowing works on what TypeScript can see at compile time. It never adds runtime checks.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Truthiness drops more than null">
                <Code>if (!s) return</Code> also catches <Code>''</Code>, <Code>0</Code> and <Code>NaN</Code>. The type
                after it says <Code>string</Code>, but the empty string took the early exit. Use{' '}
                <Code>s === undefined</Code> when an empty value is valid.
              </Trap>
              <Trap title="Reassignment undoes narrowing in callbacks">
                Since TypeScript 5.4, a narrowed parameter or <Code>let</Code> stays narrowed inside a callback created
                after its last assignment. Assign to it later in the function and the callback goes back to the declared
                type, because it might run after that assignment.
              </Trap>
              <Trap title="typeof null is 'object'">
                <Code>typeof x === 'object'</Code> narrows to <Code>object | null</Code>, not to <Code>object</Code>.
                Check for null separately.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="Truthiness: what is s on line 5, and what does size('') return?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="!s is true for undefined and for the empty string, so both take the early return. After it, TypeScript knows s is a string, but '' never got there: size('') is 0, not ''.length."
              />
              <Quiz
                question="Narrowing and callbacks: which function has an error?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="In later, x is never reassigned, so the check still holds when the callback runs. In laterReassigned, x = null comes after the callback is created; the timer could fire after it, so x inside the callback is string | null again."
              />
              <Quiz
                question="Equality narrows both sides: what is a?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="a === b can only be true when both hold the same kind of value. The only type they share is string, so inside the if both a and b are string. The else path tells TypeScript nothing, so a stays string | number."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
