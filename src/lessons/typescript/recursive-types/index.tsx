import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function RecursiveTypesLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="recursive-types.ts"
        steps={steps}
        outputTitle="tsc"
        legend={[
          { swatch: 'bg-stack', label: 'expanding now' },
          { swatch: 'bg-macro', label: 'level in the type' },
          { swatch: 'bg-micro', label: 'result / matches' },
          { swatch: 'bg-[#475569]', label: 'not expanded yet' },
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
              A <Term>recursive type</Term> mentions itself in its own definition. TypeScript never unrolls it in full,
              which would never end. It keeps the reference and expands one level when something needs to look inside:
              a value being checked, a property being read, a conditional type picking a branch.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="Data shapes">
                <Code>Json</Code>, trees, linked lists: a union where some members contain the type again.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Transformations">
                <Code>DeepReadonly</Code>, <Code>DeepPartial</Code>: a mapped type that applies itself to each value and
                stops at primitives.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Computations">
                <Code>Build</Code>, string parsers: a conditional type that calls itself with a smaller (or longer)
                argument until a base case matches.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                <>
                  A type alias may refer to itself inside an object, array, tuple, mapped or conditional type. A bare{' '}
                  <Code>type A = A | string</Code> is still an error: there is nothing to defer.
                </>,
                <>
                  Expansion is lazy. Hovering shows the outer level and leaves inner ones as{' '}
                  <Code>DeepReadonly&lt;…&gt;</Code> until you read them.
                </>,
                <>
                  A mapped type over a primitive returns the primitive. That is the base case that stops{' '}
                  <Code>DeepReadonly</Code> and friends.
                </>,
                <>
                  Type-level loops count with tuples: <Code>[...T, 0]</Code> adds one, <Code>T['length']</Code> reads
                  the count as a number literal.
                </>,
                <>
                  A conditional type whose branch is the recursive call itself is tail-recursive and may go up to 1000
                  instantiations deep. Past that, or past much smaller depths otherwise, tsc reports TS2589 and uses{' '}
                  <Code>any</Code>.
                </>,
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Wrapping the call breaks tail position">
                <Code>{"T['length'] extends N ? T : [0, ...Build<N, [...T, 0]>]"}</Code> looks almost the same, but the
                recursive call is inside a tuple. In TypeScript 6.0 that version handles 45 levels and fails with TS2589
                at 50. Keep the recursive call as the whole branch, and carry the result in an accumulator parameter.
              </Trap>
              <Trap title="DeepReadonly also freezes arrays and functions">
                A homomorphic mapped type turns <Code>string[]</Code> into <Code>readonly string[]</Code>, so{' '}
                <Code>push</Code> disappears. On a function type it maps the (empty) set of properties and the result is
                no longer callable. Production versions special-case functions.
              </Trap>
              <Trap title="TS2589 is a limit, not a verdict">
                The type may be perfectly correct and just too deep for the checker. And because the result becomes{' '}
                <Code>any</Code>, everything downstream of it stops being checked.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="Recursing through arrays: what is F?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="Each level peels one [] off with infer U and calls Flatten again: number[][][] → number[][] → number[] → number. number is not an array, so the false branch returns it."
              />
              <Quiz
                question="Recursion with template literals: what is P?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="For each key, an object value gives the key itself plus every path inside it, prefixed with 'key.'. d's value 2 is not an object, so only 'd'. Indexing the mapped type with [keyof T & string] collects all the unions."
              />
              <Quiz
                question="DeepReadonly on an array: what is s, and does line 5 compile?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="A homomorphic mapped type applied to an array produces an array, and the readonly modifier makes it readonly string[]. Readonly arrays have no mutating methods, so push does not exist."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
