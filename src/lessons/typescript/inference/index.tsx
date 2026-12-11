import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function InferenceLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="inference.ts"
        steps={steps}
        outputTitle="tsc"
        legend={[
          { swatch: 'bg-stack', label: 'being inferred now' },
          { swatch: 'bg-macro', label: 'known type' },
          { swatch: 'bg-micro', label: 'chosen / fits' },
          { swatch: 'bg-webapi', label: 'rejected' },
          { swatch: 'bg-muted', label: 'not decided' },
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
              <Term>Inference</Term> fills in a type you didn't write by looking at something you did. For a generic call,
              each argument that sits where <Code>T</Code> appears offers a <Term>candidate</Term>, and TypeScript picks one
              type that covers them. For an unannotated callback parameter, the type comes the other way, from the
              signature the callback is passed into: <Term>contextual typing</Term>. And for literals, the keyword you
              declare with decides whether <Code>'GET'</Code> stays <Code>"GET"</Code> or <Term>widens</Term> to{' '}
              <Code>string</Code>.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="Candidates">
                types collected from the arguments, one per place the type parameter appears.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Chosen type">
                a candidate that covers all the others. If none does, the first one wins and the rest are checked
                against it.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Context">
                a type the surroundings already expect, such as map's callback parameter. It flows into the
                unannotated parameter.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'A type parameter with several candidates gets one that is a supertype of all of them; with no such candidate, the first is used and the others may error.',
                'An array literal’s element type is the best common type of its elements, or their union.',
                'A callback parameter without an annotation takes its type from the function type it is passed to.',
                'let and mutable object properties widen literals (1 → number, \'GET\' → string); const variables keep them.',
                'A const type parameter (<const T>) infers as if the argument were written with as const: readonly tuples and literal properties.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Candidates don't merge into a union">
                <Code>pair(1, 'x')</Code> is an error, not <Code>{'pair<string | number>'}</Code>. If you want the union,
                write it as a type argument. Array literals behave differently: <Code>[1, 'x']</Code> happily becomes{' '}
                <Code>(string | number)[]</Code>.
              </Trap>
              <Trap title="const on the variable is not const on the object">
                <Code>{"const req = { method: 'GET' }"}</Code> still gives <Code>method: string</Code>, because the
                property can be reassigned. Use <Code>as const</Code> or a <Code>const T</Code> parameter to keep{' '}
                <Code>"GET"</Code>.
              </Trap>
              <Trap title="Contextual typing needs a context">
                Pull the callback out into its own variable, <Code>{'const f = (s) => s.length'}</Code>, and{' '}
                <Code>s</Code> has nothing to read from: under strict it is an implicit <Code>any</Code> error. Annotate
                it once you lose the context.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="Contextual typing from the DOM: what type is e?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="addEventListener has an overload keyed on the event name. 'click' maps to MouseEvent in the DOM's event map, and that type flows into the unannotated e."
              />
              <Quiz
                question="Widening inside a const: what type is req?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="const only freezes the binding req. Its method property can still be reassigned, so the literal 'GET' widens to string."
              />
              <Quiz
                question="const T on an object: what type is c?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="A const type parameter infers the argument as if it had as const: every property is readonly and literal, and the array becomes the readonly tuple [1, 2]."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
