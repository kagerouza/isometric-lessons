import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function InferLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="infer.ts"
        steps={steps}
        outputTitle="tsc"
        legend={[
          { swatch: 'bg-stack', label: 'still evaluating' },
          { swatch: 'bg-macro', label: 'in the pattern' },
          { swatch: 'bg-micro', label: 'matched / result' },
          { swatch: 'bg-webapi', label: 'no match' },
          { swatch: 'bg-[#334155]', label: 'not reached' },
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
              <Code>infer</Code> turns the <Code>extends</Code> of a conditional type into a <Term>pattern match</Term>.
              You write the shape you expect and leave a named hole, <Code>infer X</Code>, where the interesting part
              is. If the input fits the shape, TypeScript fills the hole with whatever stood there and hands it to the
              true branch. If it does not fit, there is no <Code>X</Code> and you get the false branch.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="Pattern">
                any type with holes: a function type, <Code>Promise&lt;infer V&gt;</Code>, a tuple, an object type, a
                template literal.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Capture">
                the piece of the input that sat in the hole. It is only in scope in the true branch.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Miss">
                the input does not fit. Nothing is captured; the false branch decides the answer, often{' '}
                <Code>never</Code> or <Code>T</Code> itself.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'infer may only appear inside the extends clause of a conditional type.',
                'The capture is available in the true branch only.',
                'Recursion works: call the same alias on the capture to peel layers, as Unwrap does with nested Promises.',
                'In a tuple pattern, ...infer R captures the rest as a tuple; ...unknown[] matches any number of elements and ignores them.',
                'If the same name is inferred in several covariant positions, the candidates are unioned: { a: infer U; b: infer U } gives string | number.',
                'The usual distribution rules apply: a naked type parameter on the left still distributes over unions.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Arrays are not tuples">
                <Code>string[]</Code> may be empty, so it does not match <Code>[infer H, ...unknown[]]</Code>, which needs
                at least one element. First&lt;string[]&gt; goes to the false branch.
              </Trap>
              <Trap title="One layer at a time">
                <Code>T extends Promise&lt;infer V&gt; ? V : T</Code> peels one Promise only. For nested promises recurse,
                or use the built-in <Code>Awaited</Code>.
              </Trap>
              <Trap title="Overloads keep only the last">
                Inferring from a function with several overloads uses the last signature. ReturnType of an overloaded
                function may not be the one you call.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="Tuple or array: what are R1 and R2?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="[string, number] has a first element, so H captures string. string[] has no guaranteed first element: it might be [], which the pattern rejects. So the whole array type misses and gets 'none'."
              />
              <Quiz
                question="The same name twice: what is R?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="U is inferred from both a and b. Both are covariant positions (property types), so TypeScript unions the candidates: string | number. In parameter positions it would intersect them instead."
              />
              <Quiz
                question="One step or all the way: what are R1 and R2?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="Once matches the outer Promise and returns its inside, which is still a Promise. Awaited recurses until the value is not a thenable, so it reaches number."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
