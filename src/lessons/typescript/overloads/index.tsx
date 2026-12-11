import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function OverloadsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="overloads.ts"
        steps={steps}
        outputTitle="tsc"
        legend={[
          { swatch: 'bg-stack', label: 'checked now' },
          { swatch: 'bg-macro', label: 'callable signature' },
          { swatch: 'bg-micro', label: 'matched, picked' },
          { swatch: 'bg-webapi', label: 'no match / error' },
          { swatch: 'bg-muted', label: 'hidden or never tried' },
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
              An overloaded function shows callers a list of <Term>signatures</Term>, and has one{' '}
              <Term>implementation</Term> behind them. At each call the checker walks the list top to bottom, checks the
              arguments against each signature in turn, and stops at the first one that fits. That signature alone
              decides the call's return type. The implementation's own signature is not on the list.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="Overload signatures">
                declarations without a body. These are what callers can use, in this order.
              </KeyItem>
              <KeyItem swatch="bg-muted" name="Implementation signature">
                the one with the body. It must be compatible with every overload, and is invisible from outside.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Resolution">
                first match wins. Later overloads are never consulted once one fits.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Overloads are written as signatures without bodies, directly followed by one implementation.',
                'Calls are checked against the overloads in source order; the first that accepts the arguments is picked.',
                'An argument must fit one overload as a whole. A union argument is not split across several overloads.',
                'The implementation signature is not callable. If no overload matches, the call is an error even when the implementation would accept it.',
                'Each overload must be compatible with the implementation signature, or the overload itself is an error.',
                'Type queries that need one signature (ReturnType, Parameters, typeof f passed as a callback) use the last overload.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="A broad overload first shadows the rest">
                <Code>wrap(x: unknown)</Code> listed first matches every call, so <Code>wrap(x: string)</Code> below it is
                dead code. Put the most specific signatures at the top.
              </Trap>
              <Trap title="Unions need their own overload">
                <Code>parse(v)</Code> with <Code>v: string | number</Code> fails, though every member is covered. Add a
                third overload <Code>(x: string | number): string | number</Code>, or use a single signature with a
                conditional or union return type.
              </Trap>
              <Trap title="The implementation is checked loosely">
                The body is only checked against the implementation signature. Nothing verifies that{' '}
                <Code>parse('42')</Code> really returns a number at runtime: the overloads are promises you keep by hand.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="Does every overload have to fit the implementation?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="The implementation takes only a string, so it could never serve the number overload. TypeScript checks each overload against the implementation signature and flags the one that doesn't fit."
              />
              <Quiz
                question="ReturnType of an overloaded function: what type is r?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="ReturnType has to pick one signature, and for overloads TypeScript uses the last one: (x: number): string. It is not number | string."
              />
              <Quiz
                question="One argument, but overloads of one and two parameters: what does tsc report?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="Only overload #1 accepts a single argument, so it is the only candidate and its error is reported directly: 'x' is not a number. The string overload needs two arguments and never comes into play."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
