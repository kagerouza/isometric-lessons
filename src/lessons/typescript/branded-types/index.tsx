import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function BrandedTypesLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="branded.ts"
        steps={steps}
        outputTitle="tsc"
        legend={[
          { swatch: 'bg-stack', label: 'checked on this line' },
          { swatch: 'bg-macro', label: 'a type' },
          { swatch: 'bg-micro', label: 'accepted / running' },
          { swatch: 'bg-webapi', label: 'rejected' },
          { swatch: 'bg-muted', label: 'brand erased' },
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
              TypeScript is <Term>structural</Term>: two types with the same shape are the same type. A{' '}
              <Code>type UserId = string</Code> is only a nickname, so any string fits, including an order id. A{' '}
              <Term>branded type</Term> changes the shape. It intersects <Code>string</Code> with an object that has a
              property no real string has, a <Code>__brand</Code> whose type is a unique literal. Now the shapes differ,
              and the checker keeps them apart. You get <Term>nominal</Term> behaviour from structural rules.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="The brand">
                <Code>{"{ readonly __brand: 'UserId' }"}</Code>. It exists only in the type. No value ever carries it.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="The constructor">
                the single function that validates a string and casts it with <Code>as UserId</Code>. Everything
                else has to go through it.
              </KeyItem>
              <KeyItem swatch="bg-muted" name="At runtime">
                nothing. The cast compiles to <Code>return raw;</Code> and the value stays a plain string.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                <>A branded string goes anywhere a <Code>string</Code> is wanted. A plain string does not go where the brand is wanted.</>,
                <>Two brands with different literals are incompatible: the <Code>__brand</Code> properties don't match.</>,
                <>The only way to make one is a cast. Put that cast in one constructor, next to the runtime check that makes it true.</>,
                <>Operations return plain types: <Code>u.trim()</Code> or <Code>{'`${u}`'}</Code> is a <Code>string</Code> again, not a <Code>UserId</Code>.</>,
                <>Brands are pure type information. They are erased with every other type and cost nothing at runtime.</>,
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="The brand property is a lie at runtime">
                The checker thinks <Code>u.__brand</Code> is <Code>'UserId'</Code>, but the value is a primitive string
                with no such property: it reads <Code>undefined</Code>. Never read the brand; it is there only to make
                the shapes differ.
              </Trap>
              <Trap title="Same literal, same brand">
                Brands are still compared structurally. If two modules both brand with <Code>'Id'</Code>, their types
                are interchangeable. Use a distinct literal per brand, or a <Code>declare const brand: unique symbol</Code>{' '}
                key that no other file can recreate.
              </Trap>
              <Trap title="as can skip the constructor">
                Nothing stops <Code>{"'x' as UserId"}</Code> elsewhere in the code. The pattern only protects you if
                the cast lives in one place; a lint rule against <Code>as</Code> outside constructors helps.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="Reading the brand: what type is b, and what does it print?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="The intersection says u has a __brand of type 'UserId', so b gets that type. At runtime u is just the string 'u_42', which has no __brand property, so the log prints undefined."
              />
              <Quiz
                question="Which of a, b and c keeps the brand?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="a is the same value, so it keeps the same type. trim() is declared on String to return string, and a template literal produces a string, so b and c lose the brand. If you need the brand back, go through the constructor again."
              />
              <Quiz
                question="Two teams, one literal: is this an error?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="Both types are string & { readonly __brand: 'Id' }. Brands work through structure, so identical structures are the same type and the assignment passes. Each brand needs its own literal."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
