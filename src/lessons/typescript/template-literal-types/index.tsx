import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function TemplateLiteralTypesLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="template-literal-types.ts"
        steps={steps}
        outputTitle="tsc"
        legend={[
          { swatch: 'bg-stack', label: 'matched / built now' },
          { swatch: 'bg-macro', label: 'piece going in' },
          { swatch: 'bg-micro', label: 'resulting string type' },
          { swatch: 'bg-[#475569]', label: 'matched, thrown away' },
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
              A <Term>template literal type</Term> is a template string evaluated by the type checker. The holes take
              types instead of values, and the result is a string literal type, or a union of them. Run it forwards and
              it builds names; put <Code>infer</Code> in the holes and it runs backwards, matching a string and pulling
              pieces out.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="Building">
                <Code>{'`on${Capitalize<K>}`'}</Code> fills each hole with every member of its union. Several holes
                give the cross product.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Parsing">
                <Code>{'S extends `${string}:${infer P}/${infer Rest}`'}</Code> matches left to right and binds P and
                Rest to the text between the fixed parts.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Result">
                string literal types, which you can feed into a mapped type as keys or use to type a parameter.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                <>
                  A hole accepts string, number, bigint, boolean, null, undefined and their literals. Numbers are
                  printed as they would be at runtime: <Code>{'`${1 | 2}`'}</Code> is <Code>"1" | "2"</Code>.
                </>,
                <>
                  A union in a hole distributes: one result per member. Two holes multiply. Five holes of ten digits
                  (100,000 strings) already fails with TS2590, "union type that is too complex to represent".
                </>,
                <>
                  <Code>Uppercase</Code>, <Code>Lowercase</Code>, <Code>Capitalize</Code> and{' '}
                  <Code>Uncapitalize</Code> are built in. They change letters only, nothing else.
                </>,
                <>
                  When matching, each <Code>infer</Code> followed by fixed text takes the shortest match up to that
                  text. An <Code>infer</Code> at the very end takes everything that is left.
                </>,
                <>
                  <Code>{'${string}'}</Code> in a pattern matches any text, including the empty string, so{' '}
                  <Code>{'`get${string}`'}</Code> accepts plain <Code>'get'</Code>.
                </>,
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="The first match wins, not the last">
                <Code>{'`${infer A}.${infer B}`'}</Code> on <Code>'a.b.c'</Code> splits at the first dot. To split on
                every dot, recurse on B.
              </Trap>
              <Trap title="Cross products grow fast">
                Three unions of 10 members make 1000 strings, and every check against them costs time. Prefer a
                pattern like <Code>{'`on${string}`'}</Code> when you only need the shape, not the exact list.
              </Trap>
              <Trap title="Capitalize<string> is not a free pass">
                <Code>{'`on${Capitalize<string>}`'}</Code> still checks the letter after <Code>on</Code>:{' '}
                <Code>'onclick'</Code> is rejected. The type keeps the rule even though the text is unknown.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="Two unions in one template: what is Cell?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="Each hole distributes over its union, so you get every pairing: 2 × 3 = 6 strings. The numbers 1, 2, 3 are printed as text."
              />
              <Quiz
                question="Parsing with infer: what is T?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="A is followed by the fixed text '.', so it takes the shortest match: 'a'. B is last, so it takes everything left: 'b.c'. The split happens at the first dot."
              />
              <Quiz
                question="Patterns as types: which lines are errors?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="${string} matches any text, empty included, so 'getName' and 'get' pass. 'Get' has the wrong first letter. 'onclick' fails because Capitalize<string> still requires an uppercase letter after on."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
