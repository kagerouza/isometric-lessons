import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function ReduxDevtoolsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="redux-devtools.js"
        steps={steps}
        outputTitle="browser"
        legend={[
          { swatch: 'bg-stack', label: 'in play now' },
          { swatch: 'bg-macro', label: 'a store, action or value at rest' },
          { swatch: 'bg-micro', label: 'the state the page shows' },
          { swatch: 'bg-webapi', label: 'an action with no name' },
          { swatch: 'bg-neutral', label: 'idle, or a later state jumped away from' },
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
              Redux DevTools is a recorder that sits between the store and its reducer. Each dispatch goes into a{' '}
              <Term>log</Term>: the action and the state after it. Because the state after every action is kept, the
              extension can show a <Term>diff</Term> for any row, put any earlier state back (<Term>jump</Term>), and
              send actions of its own. The store connects itself: Redux Toolkit’s <Code>configureStore</Code> looks for{' '}
              <Code>__REDUX_DEVTOOLS_EXTENSION_COMPOSE__</Code>, Zustand’s <Code>devtools()</Code> middleware for{' '}
              <Code>__REDUX_DEVTOOLS_EXTENSION__</Code>. No extension, no connection, no cost.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="Instance">
                one per connected store, named by <Code>devTools: {'{ name }'}</Code> or devtools’{' '}
                <Code>{'{ name }'}</Code>. Pick the right one first: two stores means two logs.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Action / State / Diff">
                the selected action’s payload, the whole state after it, and only what it changed.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Jump / slider">
                puts that row’s state back in the store. Your app shows it only if it re-renders on store changes.
              </KeyItem>
              <KeyItem swatch="bg-neutral" name="Dispatcher">
                sends a typed action to the store, as if your code had.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="Reading the log">
            <p>
              Reproduce the bug, then walk the log from the top and read each Diff. The first action whose diff looks
              wrong points at its reducer (or the code that dispatched it with the wrong payload). An action you expected
              and don’t see was never dispatched; an action that shows up twice was dispatched twice. Jump to the row
              before the bug to look at the screen in that state. How stores and React connect is covered in{' '}
              <LessonLink course="react" slug="external-stores">
                external stores
              </LessonLink>
              ; this lesson is about reading what the extension records.
            </p>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Name every store (devTools: { name } in Redux Toolkit, devtools(…, { name }) in Zustand) so the instance list makes sense.',
                'Find the first action whose Diff is wrong; that is where to read code.',
                'Name Zustand actions with set’s third argument, or every row reads anonymous.',
                'Subscribe UI to the store (react-redux, useSyncExternalStore, zustand’s hooks): a copy in useState won’t follow a jump.',
                'Keep actions and state serializable: functions, class instances and Maps don’t survive the log.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Jump works, the page doesn’t move">
                Time travel replaces the store’s state and notifies subscribers. A component that copied the total into
                its own <Code>useState</Code> isn’t subscribed, so it keeps the old number (quiz 3). The fix is to read
                through <Code>useSyncExternalStore(store.subscribe, …)</Code> or react-redux’s <Code>useSelector</Code>.
              </Trap>
              <Trap title="Diffs of arrays are by index">
                Removing the first item shifts every later index, so the Diff lists each position as changed (quiz 2).
                Read it as “everything moved up one”, not as three edits.
              </Trap>
              <Trap title="It ships to production too">
                Redux Toolkit turns DevTools on by default; anyone with the extension can read your production state and
                dispatch to it. Set <Code>devTools: process.env.NODE_ENV !== 'production'</Code> unless you mean it, and
                never keep secrets in state.
              </Trap>
              <Trap title="What the console shows">
                The sample runs in headless Edge on localhost:5300. <Code>open(…, {'{ redux: true }'})</Code> installs a
                stand-in on <Code>__REDUX_DEVTOOLS_EXTENSION__</Code> and <Code>__REDUX_DEVTOOLS_EXTENSION_COMPOSE__</Code>,
                the globals the extension uses, before the page loads; it is not the extension. <Code>page.redux.log()</Code>{' '}
                and <Code>diff()</Code> read what the store reported to it; <Code>jump()</Code> and{' '}
                <Code>dispatch()</Code> go back through the store. Page text is read from the DOM over the Chrome DevTools
                Protocol.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="The Zustand action now passes a third argument to set. What does the log show?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="devtools() reports set’s third argument as the action type. Without it every row says anonymous; with it the log reads like a Redux log, and you can tell which action broke the state."
              />
              <Quiz
                filename="predict.js"
                question="The reducer removes 'tea' from three items. What does the Diff show for that action?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The diff compares by key, and an array’s keys are its indexes. Removing index 0 moves milk and jam up one, so all three positions changed: one removal, three lines."
              />
              <Quiz
                filename="predict.js"
                question="Would you approve this PR? It keeps the total in useState and sets it after each dispatch."
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="No. Clicking works, but the component never subscribed, so when DevTools jumps back to 0 the button still says 4, and any dispatch from elsewhere is missed too. Read the store with useSyncExternalStore(shop.subscribe, …) instead."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
