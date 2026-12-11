import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function ReconciliationKeysLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="App.jsx"
        steps={steps}
        legend={[
          { swatch: 'bg-stack', label: 'rendering / new fiber' },
          { swatch: 'bg-macro', label: 'rendered this pass' },
          { swatch: 'bg-micro', label: 'old fiber matched by key' },
          { swatch: 'bg-webapi', label: 'state update queued' },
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
              Your component returns a fresh tree of elements on every render. Those elements are throwaway descriptions.
              What persists is the <Term>fiber</Term> React keeps for each component, and the fiber is where its state
              lives. <Term>Reconciliation</Term> is React deciding, for every new element, which old fiber it continues.
            </p>
            <KeyList>
              <KeyItem swatch="bg-micro" name="Same type, same place">
                the old fiber is reused. Its state survives and only its props change.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Different type at that place">
                the old fiber and everything under it is unmounted, state included, and a new one mounts.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="In a list, the key is the place">
                among siblings React matches by key, not by order. A key is the name a fiber answers to.
              </KeyItem>
            </KeyList>
            <p>
              So a key is not a performance hint. It decides which state belongs to which item. With{' '}
              <Code>key={'{i}'}</Code>, "row 0" means "whatever is first", so inserting at the top hands row 0's state to
              the new item.
            </p>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'React compares the new tree with the old one level by level. At each position it checks the element type, and for siblings in a list, the key.',
                'Same type and same key: keep the fiber, keep the state, update the props.',
                'Different type, or a key that was not there before: unmount the old subtree and mount a fresh one. A <div> → <section> swap resets every component inside it.',
                'Keys only need to be unique among siblings, and stable: the same item must get the same key on every render.',
                'Changing a component’s key on purpose is the clean way to reset its state, e.g. <Form key={userId} />.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Index keys break when the order changes">
                Inserting, removing, sorting or filtering shifts every index after the change, so state (checkboxes,
                inputs, open/closed flags) and uncontrolled DOM values stay with the position, not the item. Index keys
                are only safe for lists that never reorder and whose rows hold no state.
              </Trap>
              <Trap title="Random keys reset everything">
                <Code>key={'{Math.random()}'}</Code> or <Code>key={'{crypto.randomUUID()}'}</Code> in render gives a new
                key every time, so every row unmounts and remounts on every render: state lost, DOM rebuilt, focus gone.
                Create ids once, when the data is created.
              </Trap>
              <Trap title="Defining a component inside another">
                A <Code>function Row()</Code> declared inside <Code>App</Code> is a new function on every App render. To
                React that is a different type at the same place, so Row's state resets each time. Declare components at
                the top level.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="Same child, different wrapper: what does Counter log?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="Two clicks take n to 2. The checkbox swaps <div> for <section> at the same place: a different type, so React unmounts the div with its Counter and mounts a fresh section with a fresh Counter, which starts at 0."
              />
              <Quiz
                question="Two different Counters, one position: what is logged?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation={
                  'Both branches render a Counter at the same place with no key. To React that is the same fiber getting a new name prop, so the state 2 carries over to B. Add key="A" and key="B" to make them separate.'
                }
              />
              <Quiz
                question="Index keys and a deletion: which row is ticked?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="Removing A leaves keys 0 and 1, and key 2 is unmounted. Fiber 0 had done = true, and it now renders B. So B shows the tick that belonged to A, and C's fiber (the old key 2) is gone."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
