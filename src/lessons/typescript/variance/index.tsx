import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function VarianceLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="variance.ts"
        steps={steps}
        outputTitle="tsc"
        legend={[
          { swatch: 'bg-stack', label: 'checked now' },
          { swatch: 'bg-macro', label: 'declared type' },
          { swatch: 'bg-micro', label: 'assignable' },
          { swatch: 'bg-webapi', label: 'rejected / breaks' },
          { swatch: 'bg-[#334155]', label: 'done' },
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
              Start from one fact: <Code>Dog</Code> is assignable to <Code>Animal</Code>. <Term>Variance</Term> answers
              the next question: if you wrap both in the same generic, <Code>G&lt;Dog&gt;</Code> and{' '}
              <Code>G&lt;Animal&gt;</Code>, which way does assignment go now? It depends on what <Code>G</Code> does with
              its <Code>T</Code>.
            </p>
            <KeyList>
              <KeyItem swatch="bg-micro" name="Covariant (out)">
                <Code>G</Code> only hands out <Code>T</Code>: return values, readonly fields. The direction is kept:{' '}
                <Code>G&lt;Dog&gt;</Code> → <Code>G&lt;Animal&gt;</Code>.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Contravariant (in)">
                <Code>G</Code> only takes <Code>T</Code> in: function parameters. The direction flips:{' '}
                <Code>G&lt;Animal&gt;</Code> → <Code>G&lt;Dog&gt;</Code>.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Invariant (in out)">
                <Code>T</Code> goes both ways, like a getter plus a setter. Neither direction is safe, so neither is
                allowed.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Bivariant">
                both directions allowed. Sound for nothing, but TypeScript uses it for method parameters.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Return types and property reads are covariant: a function returning Dog fits one returning Animal.',
                'With strictFunctionTypes (on under strict), parameters of function types are contravariant.',
                'Parameters declared with method syntax, m(x: T): void, are bivariant even under strict. Property syntax, m: (x: T) => void, is checked strictly.',
                'Arrays are covariant although they are mutable. tsc allows Dog[] → Animal[], and a push through the wider type is not caught.',
                'TypeScript measures variance from the structure of a generic. in, out and in out on a type parameter declare it; tsc checks the declaration (TS2636) and then trusts it.',
                'Each flip counts: a callback parameter inside a parameter is flipped twice, so it ends up covariant.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Covariant arrays are unsound">
                Pass a <Code>Dog[]</Code> to a function that takes <Code>Animal[]</Code> and pushes a <Code>Cat</Code>, and
                your <Code>Dog[]</Code> now holds a cat. Accept <Code>readonly Animal[]</Code> when you only read: that
                type has no <Code>push</Code>, so the hole is closed.
              </Trap>
              <Trap title="Method syntax switches the check off">
                <Code>{'{ handle(x: Animal): void }'}</Code> accepts a Dog-only handler;{' '}
                <Code>{'{ handle: (x: Animal) => void }'}</Code> does not. If you want callbacks checked, write them as
                properties. Lib types like <Code>Array</Code> use methods on purpose, to stay covariant.
              </Trap>
              <Trap title="Annotations are not casts">
                <Code>out</Code> on a type that uses <Code>T</Code> as a parameter is an error, not an override. Use the
                annotations to document intent and to speed up checking of big generic types, not to change the answer.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="Method vs property: which assignment is an error?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="Both interfaces describe a handle taking Animal. M declares it as a method, so its parameter is bivariant and a Dog-only function is accepted. P declares a function-typed property, which strictFunctionTypes checks contravariantly: fn could be handed a Cat."
              />
              <Quiz
                question="A getter and a setter: which lines error?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="get makes Cell covariant in T, set makes it contravariant. Together they make it invariant: Cell<Dog> fails on set (it would accept only Dogs) and Cell<Animal> fails on get (it may return a Cat)."
              />
              <Quiz
                question="A callback inside a parameter: which line errors?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="T sits in the parameter of a callback that is itself a parameter. Two flips cancel out, so Each is covariant: Each<Dog> fits Each<Animal> (it only ever passes Dogs, which are Animals), but not the reverse."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
