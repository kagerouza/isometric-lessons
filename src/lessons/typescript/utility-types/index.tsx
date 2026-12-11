import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function UtilityTypesLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="utility-types.ts"
        steps={steps}
        outputTitle="tsc"
        legend={[
          { swatch: 'bg-stack', label: 'evaluated now' },
          { swatch: 'bg-macro', label: 'in the input type' },
          { swatch: 'bg-micro', label: 'in the result' },
          { swatch: 'bg-[#475569]', label: 'filtered out' },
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
              The built-in utility types are not compiler magic. Open <Code>lib.es5.d.ts</Code> and each one is a single
              line built from two tools you already have: a <Term>mapped type</Term>, which loops over a set of keys and
              writes one property per key, and a <Term>conditional type</Term>, which filters a union member by member.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="Mapped type">
                <Code>{'{ [K in Keys]: … }'}</Code> builds an object. Partial, Pick and Record are this with different
                key sets and modifiers.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Conditional type">
                <Code>T extends U ? never : T</Code> on a union runs once per member. Exclude and Extract are this.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Composition">
                Omit is just Pick of the keys Exclude leaves behind. Most custom utilities are built the same way.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                <>
                  <Code>{'{ [K in keyof T]: T[K] }'}</Code> copies T. Add <Code>?</Code> or <Code>readonly</Code> to set
                  a modifier, or <Code>-?</Code> / <Code>-readonly</Code> to remove one.
                </>,
                <>
                  Looping over <Code>keyof T</Code> keeps each property's modifiers (a homomorphic mapped type).
                  Looping over a plain union of keys, as Record does, starts fresh.
                </>,
                <>
                  A conditional type whose checked type is a naked type parameter distributes over a union.{' '}
                  <Code>never</Code> results disappear from the union, which is how members get filtered out.
                </>,
                <>
                  <Code>Pick</Code>'s K must extend <Code>keyof T</Code>. <Code>Omit</Code>'s K only extends{' '}
                  <Code>keyof any</Code> (string | number | symbol), so a misspelled key is accepted silently.
                </>,
                <>
                  Utilities run on the declared type, at compile time. <Code>Partial</Code> never removes anything from a
                  runtime object.
                </>,
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Omit doesn't check its keys">
                <Code>Omit&lt;User, 'emial'&gt;</Code> compiles and returns User unchanged. If you want typos caught,
                write a strict version: <Code>{'type StrictOmit<T, K extends keyof T> = Omit<T, K>'}</Code>.
              </Trap>
              <Trap title="Omit on a union collapses it">
                <Code>keyof (A | B)</Code> is only the keys the two share, so Omit on a union keeps only common
                properties and loses the variants. Distribute it yourself:{' '}
                <Code>{'T extends unknown ? Omit<T, K> : never'}</Code>.
              </Trap>
              <Trap title="Partial is one level deep">
                Nested objects keep their required keys. A deep version needs recursion, which is the next lesson.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="Exclude and Extract: what are A and B?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="Both distribute over the union. Exclude drops every member that extends string; Extract keeps exactly those. They are the same conditional type with the branches swapped."
              />
              <Quiz
                question="The -? modifier: what is R?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="-? removes optionality from every key, which is how the built-in Required is written. It also removes the | undefined that ? had added to a."
              />
              <Quiz
                question="Omit on a union: what is NoKind?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="keyof Shape is only the shared key, 'kind'. Exclude removes it, so Pick gets no keys at all and builds the empty object type. r and side are lost."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
