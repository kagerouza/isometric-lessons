import { CodePanel } from '../../components/CodePanel'
import { LessonPlayer } from '../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../components/Prose'
import { Quiz } from '../../components/Quiz'
import { useLang } from '../../i18n'
import * as az from './az'
import { quizzes, syntaxSample } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function ArrayPipelinesLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="array-pipelines.js"
        steps={steps}
        legend={[
          { swatch: 'bg-micro', label: 'paid order' },
          { swatch: 'bg-webapi', label: 'unpaid order' },
          { swatch: 'bg-macro', label: 'mapped number' },
          { swatch: 'bg-stack', label: 'accumulator / hand-off' },
        ]}
        az={{ steps: az.steps, legend: az.legend }}
        renderScene={(step, i) => <Scene step={step} stepIndex={i} />}
      />

      {lang === 'az' ? (
        <az.ArticleAz />
      ) : (
      <Article>
        <Section title="The mental model">
          <p>
            Think of a chain of array methods as a conveyor with stations. Each station takes the whole array, calls your
            callback once per element, and passes a <Term>new array</Term> to the next station. The input is never
            changed. Only the last station's result is kept, unless you store the middle ones yourself.
          </p>
          <KeyList>
            <KeyItem swatch="bg-micro" name="filter">
              keeps the elements whose callback returns something truthy. Output length is anywhere from 0 to the input
              length. The kept elements are the same objects, not copies.
            </KeyItem>
            <KeyItem swatch="bg-macro" name="map">
              replaces every element with what the callback returns. Output length always equals input length.
            </KeyItem>
            <KeyItem swatch="bg-stack" name="reduce">
              carries one accumulator through the array. The callback gets <Code>(acc, element)</Code> and returns the
              next accumulator; the last one is the result. It can be a number, an object, or another array.
            </KeyItem>
          </KeyList>
        </Section>

        <Section title="Destructuring, spread and ?.">
          <p>
            These three show up inside pipelines all the time. <Term>Destructuring</Term> pulls fields out of an object or
            array into bindings, right in a parameter list. <Term>Spread</Term> (<Code>...</Code>) copies the own fields
            of an object, or the items of an iterable, into a new one; in a pattern, the same dots collect the rest.{' '}
            <Term>Optional chaining</Term> (<Code>?.</Code>) stops and returns <Code>undefined</Code> when the left side is{' '}
            <Code>null</Code> or <Code>undefined</Code>, and pairs well with <Code>??</Code> for a fallback.
          </p>
          <div className="my-6">
            <CodePanel code={syntaxSample} title="syntax.js" />
          </div>
          <p>
            Node prints <Code>{"[ { id: 'A1', total: 30, name: 'Ada' }, { id: 'B2', total: 40, name: 'guest' } ]"}</Code>{' '}
            and then <Code>{"30 1 { id: 'A1', total: 0, name: 'Ada' }"}</Code>. B2 has no customer, so{' '}
            <Code>customer?.name</Code> is <Code>undefined</Code> instead of a TypeError, and <Code>??</Code> swaps in{' '}
            <Code>'guest'</Code>. In <Code>{'{ ...first, total: 0 }'}</Code> later keys win, which is how you override one
            field without touching the original.
          </p>
        </Section>

        <Section title="The rules">
          <Rules
            items={[
              'filter, map and reduce return new values and leave the input array alone. (sort, reverse and splice do mutate; toSorted and toReversed do not.)',
              'A chain is eager: each method runs over the whole array before the next one starts, and builds a full intermediate array.',
              'Always pass reduce an initial value. Without one it uses the first element, and an empty array throws.',
              <>
                Destructuring defaults apply only when the value is <Code>undefined</Code>, not when it is <Code>null</Code>.
              </>,
              'Spread copies one level. Nested objects are shared between the copy and the original.',
            ]}
          />
        </Section>

        <Section title="Traps worth knowing">
          <Traps>
            <Trap title="map passes three arguments">
              The callback receives <Code>(element, index, array)</Code>. <Code>{"['1', '2', '3'].map(parseInt)"}</Code>{' '}
              gives <Code>[ 1, NaN, NaN ]</Code> because the index becomes parseInt's radix. Wrap it:{' '}
              <Code>{'s => parseInt(s, 10)'}</Code>.
            </Trap>
            <Trap title="sort compares strings by default">
              <Code>[10, 9, 1].sort()</Code> gives <Code>[ 1, 10, 9 ]</Code> and reorders the array in place. Pass a
              comparator, <Code>(a, b) =&gt; a - b</Code>, and use <Code>toSorted</Code> if you need the original kept.
            </Trap>
            <Trap title="Mutating inside map">
              Because filter and map hand over the same objects, <Code>{'o => { o.total = 0; return o; }'}</Code> changes
              the objects in the original array too. Return a new object with spread instead.
            </Trap>
          </Traps>
        </Section>

        <Section title="Check yourself">
          <div className="space-y-8">
            <Quiz
              question="reduce on an empty array: what is printed?"
              code={quizzes[0].code}
              answer={quizzes[0].answer}
              explanation="With no initial value, reduce needs a first element to start from, and there is none, so it throws a TypeError. With 0 as the initial value it simply returns 0."
            />
            <Quiz
              question="Spread is shallow: what does a look like now?"
              code={quizzes[1].code}
              answer={quizzes[1].answer}
              explanation="b got its own id, but tags was copied as a reference. Both objects point at one array, so the push shows up through a."
            />
            <Quiz
              question="Defaults and optional chaining: what is printed?"
              code={quizzes[2].code}
              answer={quizzes[2].answer}
              explanation="qty is missing (undefined), so its default 1 applies. note is null, which does not trigger a default. customer is null, so ?. returns undefined and ?? falls back to 'guest'."
            />
          </div>
        </Section>
      </Article>
      )}
    </>
  )
}
