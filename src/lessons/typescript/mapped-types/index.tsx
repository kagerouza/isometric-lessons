import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function MappedTypesLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="mapped.ts"
        steps={steps}
        outputTitle="tsc"
        legend={[
          { swatch: 'bg-stack', label: 'K is this key now' },
          { swatch: 'bg-macro', label: 'key of User' },
          { swatch: 'bg-micro', label: 'key in the result' },
          { swatch: 'bg-webapi', label: 'remapped to never' },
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
              A <Term>mapped type</Term> is a for loop that builds an object type. <Code>[K in keyof T]</Code> walks the
              keys of <Code>T</Code> one at a time; for each one, the right side says what the value type should be. Two
              optional extras change the result: <Term>modifiers</Term> (<Code>readonly</Code>, <Code>?</Code>) with a +
              or − in front, and an <Code>as</Code> clause that computes a new key.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="K">
                the loop variable. It holds one key at a time, as a literal type like <Code>"id"</Code>.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="T[K]">
                the value type at that key. Wrap it, replace it, or keep it as it is.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="as … never">
                key remapping. Whatever the as clause gives becomes the key; <Code>never</Code> means the key is left out.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Over keyof T (a homomorphic mapped type), each key keeps its readonly and ? unless you change them.',
                '-readonly and -? remove a modifier; +readonly and +? (or plain readonly and ?) add it.',
                '-? also removes the undefined that ? added to the value type.',
                'as computes the new key from K, often with a template literal: `get${Capitalize<K & string>}`. The new key keeps the source key\'s modifiers.',
                'A key remapped to never is dropped. Combined with a conditional on T[K], this filters keys by value type.',
                'Homomorphic mapped types over arrays and tuples produce arrays and tuples, not objects with index keys.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Optional means | undefined">
                Under strict, reading an optional key gives <Code>string | undefined</Code>. A filter like{' '}
                <Code>T[K] extends string</Code> silently drops every optional string key, as email in the lesson.
              </Trap>
              <Trap title="Not every mapped type copies modifiers">
                <Code>{"{ [K in 'id' | 'email']: User[K] }"}</Code> maps over a plain union, not over <Code>keyof User</Code>.
                tsc gives <Code>{'{ id: number; email: string | undefined; }'}</Code>: id is no longer readonly and
                email is no longer optional.
              </Trap>
              <Trap title="K & string in templates">
                <Code>keyof T</Code> is <Code>string | number | symbol</Code> as far as a generic knows, and{' '}
                <Code>Capitalize</Code> only accepts strings: without the intersection tsc reports TS2344.{' '}
                <Code>K & string</Code> keeps only the string keys.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="Map over a tuple: what is R?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="When T is a tuple, a homomorphic mapped type maps only the element positions and keeps the result a tuple. Each element is wrapped in its own one-element tuple; length and the array methods are left alone."
              />
              <Quiz
                question="Drop the methods: what is R?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="For move, T[K] is a function type, so the as clause gives never and the key is dropped. x and label fail the check and keep their own names."
              />
              <Quiz
                question="Strip both modifiers: what is R?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="-readonly removes readonly and -? removes the question mark. -? also strips undefined from the value type, even though Opts wrote | undefined explicitly, so port is a plain number."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
