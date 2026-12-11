import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function TypePredicatesLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="predicates.ts"
        steps={steps}
        outputTitle="tsc"
        legend={[
          { swatch: 'bg-stack', label: 'what the predicate claims' },
          { swatch: 'bg-macro', label: 'in the type here' },
          { swatch: 'bg-micro', label: 'confirmed, safe' },
          { swatch: 'bg-webapi', label: 'crash: claim was false' },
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
              Built-in checks like <Code>typeof</Code> narrow because TypeScript knows what they prove. Your own
              functions are opaque to it: a function returning <Code>boolean</Code> narrows nothing. A{' '}
              <Term>type predicate</Term> (<Code>v is T</Code>) or an <Term>assertion function</Term> (
              <Code>asserts v is T</Code>) attaches a claim to the function, and the checker applies that claim wherever the
              function is called. It never checks that the claim is true.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="v is T">
                returns a boolean; true means v is T. Narrows the if branch to T and the else branch to the rest.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="asserts v is T">
                returns only if v is T, otherwise throws. Narrows every line after the call.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="The catch">
                the body is checked only for returning a boolean (or void). A wrong predicate compiles and fails at
                runtime, far from its definition.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'A predicate parameter name must match a parameter of the function: (a: Pet): a is Fish.',
                'T must be assignable to the parameter type: you can claim something narrower, not something unrelated.',
                'if (isFish(a)) narrows to Fish; the else branch gets the union minus Fish.',
                'array.filter(pred) returns T[] when pred is a type predicate. Since TS 5.5, simple arrow functions like x => x !== null are inferred as predicates.',
                'An assertion function must be called through a name with an explicit type annotation (a function declaration, or a const with an annotated type).',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="filter(Boolean) does not narrow">
                <Code>Boolean</Code> is not declared as a predicate, so <Code>xs.filter(Boolean)</Code> keeps{' '}
                <Code>null</Code> in the element type. Write <Code>x =&gt; x !== null</Code> instead and TypeScript 5.5+
                infers the predicate for you.
              </Trap>
              <Trap title="A predicate's false branch is a claim too">
                If <Code>isFish</Code> returns false for some fish (say, one with an optional <Code>swim</Code>), the else
                branch still calls it a <Code>Bird</Code>. Predicates must be exact in both directions.
              </Trap>
              <Trap title="Arrow assertion functions need an annotation">
                <Code>const assertStr = (v: unknown): asserts v is string =&gt; …</Code> looks right but calling it is error
                TS2775. Use a <Code>function</Code> declaration, or annotate the const with its function type.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="Inferred predicates: what are a and b?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="Since TypeScript 5.5 the arrow x => x !== null is inferred as x is number, so filter picks its predicate overload. Boolean is a plain function returning boolean, so b keeps null in its type even though the runtime result has no nulls."
              />
              <Quiz
                question="Negated predicate: what is v on lines 7 and 9?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="!isStr(v) is true exactly when the predicate is false, so inside that branch string is removed and v is number. That branch returns, so line 9 only sees string."
              />
              <Quiz
                question="An arrow assertion: does the call compile?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="Control flow analysis has to know a call is an assertion before it infers anything. It only looks at declared types, so assert needs an explicit annotation. A function declaration has one built in."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
