import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function GenericsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="generics.ts"
        steps={steps}
        outputTitle="tsc"
        legend={[
          { swatch: 'bg-stack', label: 'this line' },
          { swatch: 'bg-macro', label: 'known type' },
          { swatch: 'bg-micro', label: 'slot filled' },
          { swatch: 'bg-webapi', label: 'error' },
          { swatch: 'bg-muted', label: 'empty / any' },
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
              A <Term>type parameter</Term> is a slot in a function's signature. Writing <Code>{'<T>'}</Code> declares
              the slot; using <Code>T</Code> in a parameter and in the return type wires both to it. Every call fills the
              slot with one concrete type, either one you write (<Code>{'first<number>'}</Code>) or one TypeScript
              reads off the arguments. Whatever goes in at the parameter comes out, exactly, at the return.
            </p>
            <KeyList>
              <KeyItem swatch="bg-muted" name="Declaration">
                <Code>{'function first<T>(items: T[]): T'}</Code>: one slot, two places that point at it.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Call">
                fills the slot for that call only. The next call starts with an empty slot again.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Result">
                the return type with the slot's content substituted: <Code>number</Code>, <Code>string</Code>,{' '}
                <Code>boolean</Code>.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'A type parameter is declared in <…> and is in scope for the parameters, the return type and the body.',
                'Each call gets its own T. Calls never share or remember a filling.',
                'An explicit type argument (first<number>) fixes T first; the arguments are then checked against it.',
                'Without one, TypeScript infers T by matching argument types against the parameter types.',
                'Inside the body T is unknown in advance, so only operations valid for every T are allowed.',
                'any is not a slot: it accepts everything and returns something unchecked, so the link between input and output is gone.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="A type parameter used once is noise">
                <Code>{'function log<T>(x: T): void'}</Code> uses <Code>T</Code> only once, so it connects nothing. Write{' '}
                <Code>x: unknown</Code> instead. A slot earns its place when it links two positions.
              </Trap>
              <Trap title="any spreads">
                <Code>firstAny</Code> returns <Code>any</Code>, so <Code>lost</Code> is <Code>any</Code>, and so is
                everything computed from it. One <Code>any</Code> at a boundary switches the checker off downstream.
              </Trap>
              <Trap title="An empty array fills the slot with never">
                <Code>last([])</Code> has no element to read a type from, so <Code>T</Code> becomes{' '}
                <Code>never</Code>. Pass a type argument (<Code>{'last<string>([])'}</Code>) when the array starts empty.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="The slot inside an object: what type is w?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="42 fills T with number (the literal widens, because T only appears inside the object it returns). The inferred return type is { value: T }, so w is { value: number }."
              />
              <Quiz
                question="Nothing to infer from: what type is x?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="An empty array literal gives no candidate for T, so T is never. The return type T | undefined becomes never | undefined, which is just undefined."
              />
              <Quiz
                question="Two kinds of element: what type is k?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="The array literal [1, 'a'] is (string | number)[] on its own. Matching that against T[] fills the slot with string | number, and the return type follows."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
