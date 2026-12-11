import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function DeferredValueLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="Search.jsx"
        steps={steps}
        legend={[
          { swatch: 'bg-stack', label: 'rendering now' },
          { swatch: 'bg-macro', label: 'rendered this pass' },
          { swatch: 'bg-micro', label: 'skipped by memo' },
          { swatch: 'bg-webapi', label: 'queued / lagging' },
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
              <Code>useDeferredValue(value)</Code> gives you a copy of a value that is allowed to fall behind. Every
              update to the original now produces <Term>two renders</Term> instead of one:
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="The urgent render">
                runs immediately with the new value, but the deferred copy still holds the old one. Anything that depends
                only on the deferred copy can be skipped, so this render is fast and the input updates at once.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="The background render">
                starts after that commit, with the deferred copy set to the new value. It is interruptible: if another
                update arrives, React throws the unfinished work away and starts over with the latest value.
              </KeyItem>
            </KeyList>
            <p>
              The deferred value only moves forward when a background render <Term>commits</Term>. That is why, in the
              walkthrough, query goes from "" straight to "ab": the "a" list was never finished, so it never existed.
            </p>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'During an urgent render, useDeferredValue returns the previous value. In the background render that follows, it returns the new one.',
                'The slow part must be skipped in the urgent render: wrap it in memo and pass it only the deferred value.',
                'Background renders yield between components. An urgent update interrupts them and the partial work is discarded.',
                'On mount there is nothing to lag behind, so the deferred value equals the value, unless you pass an initialValue as the second argument.',
                'There is no fixed delay. Unlike debouncing, a fast device catches up almost at once and a slow one simply lags more.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Forgetting memo">
                Without memo, the slow list re-renders in the urgent pass anyway, with the old query, and typing is as slow
                as before. You pay for an extra render and gain nothing.
              </Trap>
              <Trap title="Passing a new object">
                <Code>{'useDeferredValue({ sort: \'asc\' })'}</Code> receives a new object every render, so React sees a
                change every time and schedules a background render after every update. Pass primitives, or objects
                created outside render.
              </Trap>
              <Trap title="Showing stale results without a hint">
                While the copy lags, the list shows results for older text. Compare <Code>query !== text</Code> and dim
                the list so the user knows fresh results are coming.
              </Trap>
              <Trap title="One busy component cannot be split">
                React yields between components, not inside one. A single component that takes 200 ms still blocks for
                200 ms. Split the work into smaller components, like the rows here.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="No memo: what does List log when you type “a”?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="Mount logs List &quot;&quot;. Typing triggers the urgent render, where query is still &quot;&quot;; without memo, List renders again anyway. Then the background render runs with &quot;a&quot;."
              />
              <Quiz
                question="initialValue: what is logged on mount?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="With a second argument, the first render uses that initialValue and React schedules a background render with the real value straight after. Without it, the mount would log only Results &quot;cats&quot;."
              />
              <Quiz
                question="A new object every render: how many renders per click?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="The object literal is a new value on every render, so the deferred copy never equals the value. Each click causes an urgent render and then a background render to catch up. With a primitive it would be one render per click."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
