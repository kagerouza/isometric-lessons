import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function PiniaStoresLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="pinia-stores.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'running now' },
          { swatch: 'bg-macro', label: 'store state at rest' },
          { swatch: 'bg-micro', label: 'updated as it should' },
          { swatch: 'bg-webapi', label: 'a stale copy' },
          { swatch: 'bg-neutral', label: 'not created yet' },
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
              A <Term>Pinia</Term> store is a <Code>reactive()</Code> object made once per <Term>pinia</Term> instance and
              handed to everyone who calls <Code>useCart()</Code>. <Code>defineStore</Code> only describes it; the first{' '}
              <Code>useCart()</Code> after <Code>app.use(pinia)</Code> builds it. Because each app gets its own pinia,
              shared state lives in the app, not in the module: that is the difference from the module-level ref in the
              composables lesson, and why stores are safe on a server.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="State, getters, actions">
                state is reactive data, getters are <Code>computed</Code>, actions are methods bound to the store.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="It is still a reactive object">
                destructuring a primitive out of it copies the value; use <Code>storeToRefs</Code>.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="$patch and $subscribe">
                <Code>$patch(fn)</Code> applies several changes as one; <Code>$subscribe</Code> hears each patch
                (and each direct write) with its type.
              </KeyItem>
              <KeyItem swatch="bg-neutral" name="Option or setup store">
                option stores have <Code>state()</Code>, so <Code>$reset</Code> works. Setup stores (a function
                returning refs) don’t: write your own reset.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Call useStore() inside setup or after app.use(pinia), never at the top of a module.',
                'Destructure state and getters with storeToRefs(store); take actions straight from the store.',
                'Change several keys with $patch(fn) when subscribers or devtools should see one change.',
                'In a setup store, write a reset action that sets each ref back; $reset only exists for option stores.',
                'Keep per-user data out of module variables; on a server, create one pinia per request.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Store used before pinia">
                A router guard or a helper module calling <Code>useCart()</Code> at import time runs before{' '}
                <Code>app.use(pinia)</Code> and throws. Call it inside the function that needs it.
              </Trap>
              <Trap title="storeToRefs on actions">
                <Code>storeToRefs</Code> skips actions. Destructure actions from the store itself; they are bound, so{' '}
                <Code>{'const { add } = cart'}</Code> keeps working.
              </Trap>
              <Trap title="Objects survive destructuring">
                <Code>{'const { items } = cart'}</Code> keeps the same array proxy, so it looks live, until{' '}
                <Code>$reset</Code> or an assignment replaces the array and your copy points at the old one.
              </Trap>
              <Trap title="What the console shows">
                The sample runs with real Vue 3.5 and Pinia in Node. <Code>flush: 'sync'</Code> makes the badge effect
                rerun the moment count changes; components batch. Quizzes use <Code>setActivePinia</Code> instead of an
                app.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this logout code? The session store is a setup store. What prints?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. A setup store has no state() function, so $reset throws and the user stays logged in. Add a reset action that sets user.value back, and call that."
              />
              <Quiz
                filename="predict.js"
                question="useCart() runs before any pinia exists, then after setActivePinia. What prints?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="With no active pinia there is nowhere to keep the store, so Pinia throws. Once a pinia is active, the same call builds the store with an empty items array."
              />
              <Quiz
                filename="predict.js"
                question="add and items are destructured from the store, then add runs twice. What prints?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="Actions are bound to the store, so the destructured add still pushes to cart.items. items is the same array proxy, not a copy, so it shows 2 too. Only primitives are copied by destructuring."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
