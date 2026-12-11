import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function ConstraintsKeyofLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="constraints.ts"
        steps={steps}
        outputTitle="tsc"
        legend={[
          { swatch: 'bg-stack', label: 'checked now' },
          { swatch: 'bg-macro', label: 'known type' },
          { swatch: 'bg-micro', label: 'passes / matched' },
          { swatch: 'bg-webapi', label: 'rejected' },
          { swatch: 'bg-muted', label: 'not filled yet' },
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
              A plain type parameter accepts anything, so the body can assume nothing about it. A{' '}
              <Term>constraint</Term>, <Code>T extends Shape</Code>, puts a gate in front of the slot: a call may fill it
              only with a type assignable to <Code>Shape</Code>, and in return the body may use everything{' '}
              <Code>Shape</Code> promises. <Code>keyof T</Code> turns an object type into the union of its keys, and{' '}
              <Code>T[K]</Code> (<Term>indexed access</Term>) reads the type of one property back out.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="Constraint">
                the gate: <Code>T extends HasLength</Code>, <Code>K extends keyof T</Code>.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="keyof">
                a union of literal key types: <Code>keyof User</Code> is <Code>"id" | "name"</Code>.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="T[K]">
                the property type at that key: <Code>User["id"]</Code> is <Code>number</Code>.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'T extends X means: T must be assignable to X. It is a lower bar, not a type: T is still filled with the exact argument type.',
                'Inside the body, a constrained T can be used as an X (its properties and methods are available).',
                'An argument that does not satisfy the constraint is an error at that argument.',
                'keyof T is the union of T’s known keys as literal types; with an index signature it is string | number (or number).',
                'T[K] looks up the property type; with a union K it gives the union of those property types.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="The constraint is not the result">
                <Code>longest([1, 2], [3])</Code> returns <Code>number[]</Code>, not <Code>HasLength</Code>. If you write
                the parameter as <Code>a: HasLength</Code> instead of a constrained <Code>T</Code>, the exact type is lost
                at the return.
              </Trap>
              <Trap title="A union key gives a union value">
                If the key is only known as <Code>'id' | 'name'</Code>, <Code>T[K]</Code> is{' '}
                <Code>number | string</Code>. Exact results need the exact key at the call.
              </Trap>
              <Trap title="keyof an index signature includes number">
                <Code>{'keyof { [key: string]: boolean }'}</Code> is <Code>string | number</Code>, because JavaScript
                turns numeric keys into strings. Filter with <Code>{'K & string'}</Code> when you build strings from
                keys.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="Which calls get past the gate?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="Strings, arrays and an object literal with a length property all have length: number. Only 5 does not, so only line 7 is an error."
              />
              <Quiz
                question="An inexact key: what type is v?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="K is filled with 'id' | 'name', so T[K] is User['id' | 'name'], which is the union of both property types: number | string, printed as string | number."
              />
              <Quiz
                question="keyof a dictionary: what type is dk?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="A string index signature also accepts numeric keys, because obj[1] is the same as obj['1'] at runtime. So keyof gives string | number."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
