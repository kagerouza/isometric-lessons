import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function ConditionalTypesLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="conditional.ts"
        steps={steps}
        outputTitle="tsc"
        legend={[
          { swatch: 'bg-stack', label: 'evaluated now' },
          { swatch: 'bg-macro', label: 'input member' },
          { swatch: 'bg-micro', label: 'branch result' },
          { swatch: 'bg-webapi', label: 'became never' },
          { swatch: 'bg-[#334155]', label: 'idle' },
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
              A <Term>conditional type</Term> is an if statement the compiler runs on types:{' '}
              <Code>T extends U ? X : Y</Code>. Once <Code>T</Code> is known, TypeScript asks whether it is assignable
              to <Code>U</Code> and replaces the whole expression with <Code>X</Code> or <Code>Y</Code>. The twist is
              unions: when <Code>T</Code> is a bare type parameter, the check runs once per member and the answers are
              joined back into a union.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="Check type">
                the part left of <Code>extends</Code>. If it is a naked type parameter, the conditional is{' '}
                <Term>distributive</Term>.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Extends type">
                the test. Passing means assignable, the same relation as <Code>const x: U = t</Code>.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Branches">
                the type produced for members that pass (true) or fail (false). A branch of <Code>never</Code>{' '}
                removes the member from the result.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'With a concrete input, T extends U ? X : Y resolves to exactly one branch.',
                'If the check type is a naked type parameter and the argument is a union, each member is checked separately and the results are unioned: IsString<string | number> is true | false, printed as boolean.',
                'Distribution happens only through a type parameter. Writing the union inline, (string | number) extends string, checks it as one type.',
                'Wrapping both sides, [T] extends [U], turns distribution off.',
                'never is the empty union. A distributive conditional over never runs zero times and gives never.',
                'If T is still an unresolved type parameter (inside a generic function), the conditional stays deferred until T is known.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="boolean is a union">
                <Code>boolean</Code> is <Code>true | false</Code>, so it distributes too. A conditional fed{' '}
                <Code>boolean</Code> often comes back as <Code>boolean</Code> when you expected one branch.
              </Trap>
              <Trap title="Testing for never needs brackets">
                <Code>T extends never ? true : false</Code> gives <Code>never</Code> for <Code>never</Code>, not{' '}
                <Code>true</Code>. Write <Code>[T] extends [never]</Code>.
              </Trap>
              <Trap title="Distribution can surprise ToArray">
                <Code>T extends unknown ? T[] : never</Code> turns <Code>string | number</Code> into{' '}
                <Code>string[] | number[]</Code>: arrays that each hold one kind. If you wanted one mixed array, wrap T
                or write <Code>T[]</Code> without a conditional.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="Flip a boolean: what is R?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="boolean is true | false, so Flip distributes. true goes to the true branch and becomes false; false goes to the false branch and becomes true. false | true is boolean again."
              />
              <Quiz
                question="Through a parameter vs inline: what are R1 and R2?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Is<SN> passes the union through the type parameter T, so it distributes: string gives 'yes', number gives 'no'. R2 writes the check type directly; there is no type parameter to distribute over, so string | number is tested as a whole and fails."
              />
              <Quiz
                question="Testing for never: what is R?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="T is naked, so the conditional distributes over never, which has no members. Zero checks produce the empty union: never. [T] extends [never] would give true."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
