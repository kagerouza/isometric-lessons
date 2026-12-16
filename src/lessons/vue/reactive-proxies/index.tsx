import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function ReactiveProxiesLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="reactive-proxies.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'running now' },
          { swatch: 'bg-macro', label: 'data or a dependency at rest' },
          { swatch: 'bg-micro', label: 'reran because it should' },
          { swatch: 'bg-webapi', label: 'a change nobody saw, a stale copy' },
          { swatch: 'bg-neutral', label: 'not tracked' },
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
              React reruns a component when you call a setter. Vue instead watches your data. <Code>reactive()</Code>{' '}
              wraps an object in a <Term>Proxy</Term>. While an <Term>effect</Term> runs (a component’s render, a{' '}
              <Code>computed</Code>, a <Code>watchEffect</Code>), every read through the proxy is recorded as “this
              effect depends on this key” (<Term>track</Term>). Every write through the proxy looks up who depends on
              that key and reruns them (<Term>trigger</Term>). Nothing else is watched.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="Per key, per run">
                an effect depends on the exact keys it read during its last run. A key it skipped behind an{' '}
                <Code>if</Code> doesn’t count until a run actually reads it.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Only real changes">
                writing the same value triggers nothing; adding or deleting a key triggers anyone who iterated the
                object.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Only through the proxy">
                writing the original object, or a value you copied out, changes data without telling anyone.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Lazy and deep">
                nested objects get their own proxy the first time you read them, one per object, cached.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Keep the proxy and use only the proxy. Never keep or write to the object you passed into reactive().',
                'Don’t destructure or spread a reactive object if you want the parts to stay live: use toRefs(obj), or keep reading obj.key.',
                'A composable should return refs (or toRefs of its state), not a spread of a reactive object.',
                'Expect an effect to depend on what it read last time, not on everything it could read. Conditions change its dependencies.',
                'Use isReactive and toRaw only to debug or to hand data to code that must not trigger updates.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Spreading props or state">
                <Code>{'{ ...cart }'}</Code> and <Code>{'const { count } = cart'}</Code> read each value once and copy it.
                In a template that shows the first value forever. <Code>toRefs(cart)</Code> gives you refs that read
                through the proxy instead.
              </Trap>
              <Trap title="Primitives can’t be proxied">
                A Proxy needs an object. <Code>reactive(0)</Code> warns and returns 0, which is why{' '}
                <Code>ref()</Code> exists: a small object whose <Code>.value</Code> is tracked. That’s the next lesson.
              </Trap>
              <Trap title="Some objects shouldn’t be reactive">
                Class instances from libraries, maps of thousands of rows or DOM nodes don’t need tracking. Wrapping them
                costs time and can break code that compares identities. The performance lesson covers{' '}
                <Code>markRaw</Code> and <Code>shallowRef</Code>.
              </Trap>
              <Trap title="What the console shows">
                The sample runs with real Vue 3.5 in Node. <Code>flush: 'sync'</Code> makes each effect rerun the moment
                its data changes, so every trigger shows in order. A component’s render is batched and runs later; the
                scheduler lesson shows that. Quizzes leave out the <Code>import</Code> line.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this composable? add() runs twice. What does the component see?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. The spread copies count out of the proxy once, as the number 0. add() changes the reactive cart, but the copy never changes. Return toRefs(cart) (or a ref) so count stays connected."
              />
              <Quiz
                filename="predict.js"
                question="The effect only reads b when a is over 5. What prints?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="On its first run the effect read only a, so b = 3 reruns nothing. a = 10 reruns it, and this time it reads b too, so b = 4 reruns it again. Three runs in all."
              />
              <Quiz
                filename="predict.js"
                question="The effect reads list.length. Which of the three writes rerun it?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="push changes length, so it reruns. list[0] = 'b' replaces an item but not the length, and nothing read index 0, so nothing happens. Setting length to 0 reruns it."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
