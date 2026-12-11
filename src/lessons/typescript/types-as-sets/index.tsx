import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function TypesAsSetsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="sets.ts"
        steps={steps}
        outputTitle="tsc"
        legend={[
          { swatch: 'bg-stack', label: 'set being checked' },
          { swatch: 'bg-macro', label: 'in the set' },
          { swatch: 'bg-micro', label: 'assigned, fits' },
          { swatch: 'bg-webapi', label: 'outside: error' },
          { swatch: 'bg-muted', label: 'not in the set' },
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
              A type is a <Term>set of values</Term>. <Code>'a'</Code> is the set holding one string;{' '}
              <Code>string</Code> holds every string; <Code>{'{ name: string }'}</Code> holds every object that has a
              string <Code>name</Code>. When you write <Code>const x: T = e</Code>, the checker asks one question: is
              every value <Code>e</Code> could be also inside <Code>T</Code>? That is <Term>assignability</Term>, and it is
              just the subset relation.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="| is union">
                a value in either set. More members, so a wider type that accepts more and promises less.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="& is intersection">
                a value in both sets. For object types that means satisfying both shapes, so the set gets smaller.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="unknown and never">
                the top and bottom of the lattice: unknown contains every value, never contains none.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'S is assignable to T when every value of S is also a value of T (S ⊆ T).',
                "A literal type is a one-value set; a union of literals is the set of exactly those values.",
                'Object types are open sets: { name: string } contains objects with extra properties too.',
                'A & B on objects requires both sets of properties; on disjoint primitives (string & number) it is never.',
                'Everything is assignable to unknown; never is assignable to everything, and nothing but never is assignable to it.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Intersecting objects adds properties, not removes them">
                It is easy to read <Code>A & B</Code> as “the properties they share”. It is the opposite: the set of values
                is smaller, so each value must carry more. The properties you can use on <Code>A & B</Code> are those of A
                plus those of B.
              </Trap>
              <Trap title="A wider member swallows the narrow ones">
                <Code>'x' | string</Code> is just <Code>string</Code>: <Code>'x'</Code> is already inside it. The literal
                disappears from hover text and from autocomplete.
              </Trap>
              <Trap title="Conflicting properties make never">
                <Code>{"{ k: 'a' } & { k: 'b' }"}</Code> needs <Code>k</Code> to be both <Code>'a'</Code> and{' '}
                <Code>'b'</Code>. No value can, so the whole type reduces to <Code>never</Code>, and you get an error far
                from where the mistake was made.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="Absorption and conflict: what are t and k?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="'x' is already a member of string, so the union adds nothing: T is string. For K, the property k would have to be 'a' and 'b' at the same time. The intersection of those two sets is empty, so K is never."
              />
              <Quiz
                question="Union or intersection: which line errors?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="A | B accepts a value from either set, and { a: 1 } is in A. A & B only accepts values in both sets, so the object also needs b."
              />
              <Quiz
                question="Top and bottom: which line errors?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="never is the empty set, and the empty set is a subset of every set, so a call returning never fits number. unknown is the opposite: it might be any value, so it fits no target narrower than itself until you narrow it."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
