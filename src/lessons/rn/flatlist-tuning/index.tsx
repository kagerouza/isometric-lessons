import { LessonPlayer } from '../../../components/LessonPlayer'
import {
  Article,
  Code,
  KeyItem,
  KeyList,
  LessonLink,
  Rules,
  Section,
  Term,
  Trap,
  Traps,
} from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function FlatlistTuningLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="flatlist-tuning.jsx"
        steps={steps}
        outputTitle="react-native"
        legend={[
          { swatch: 'bg-stack', label: 'rendering now' },
          { swatch: 'bg-macro', label: 'state or props at rest' },
          { swatch: 'bg-micro', label: 'skipped / the fix' },
          { swatch: 'bg-webapi', label: 'rendered for nothing / the cause' },
          { swatch: 'bg-neutral', label: 'idle' },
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
              FlatList renders only a window of rows, which is why a list of 1000 starts fast. But the rows it does
              render follow React’s ordinary rules: <Term>when FlatList re-renders, it calls renderItem for every row
              in the window</Term>, and each row re-renders unless something lets it skip. On a phone, those renders
              run on the JS thread, the same thread that handles taps.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="What triggers it">
                FlatList is a PureComponent: it re-renders when one of its props is a new value. An inline{' '}
                <Code>renderItem</Code>, <Code>keyExtractor</Code> or style object is new on every parent render.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="What lets a row skip">
                <Code>memo</Code> on the row component, and props that stay the same: the same item object, no inline
                arrow functions or objects passed down.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Keys">
                with no <Code>keyExtractor</Code>, FlatList uses <Code>item.key</Code>, then <Code>item.id</Code>,
                then the index. Index keys make every row change identity when you insert at the top.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Data changes">
                FlatList only updates when <Code>data</Code> or another prop changes. State a row shows that isn’t in
                its props needs <Code>extraData</Code>, or rows show stale values.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Wrap row components in memo, and keep renderItem and keyExtractor stable (useCallback, or defined outside the component).',
                'Give rows a stable key from the data (an id), never the index, if rows can be added, removed or reordered.',
                'Don’t pass new arrow functions or objects to a memo row; pass ids and a stable handler instead.',
                'Update data immutably: a new array for a change, the same item objects for rows that didn’t change.',
                'Count renders (a counter, as here, or the React DevTools profiler) before and after; memo has a cost too.',
                'For fixed-height rows, add getItemLayout so the list can jump and scroll without measuring every row.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="memo that never skips">
                A memo row that receives <Code>onPress={'{() => open(item.id)}'}</Code> gets a new function on every
                render, so memo compares, finds a change, and renders anyway (quiz 1).
              </Trap>
              <Trap title="One inline prop is enough">
                Making <Code>renderItem</Code> stable but leaving <Code>keyExtractor</Code> or{' '}
                <Code>contentContainerStyle</Code> inline still re-renders the list on every parent render.
              </Trap>
              <Trap title="It’s not the list’s length">
                1000 orders or 100,000: FlatList renders the same 10 rows first. The cost that grows is how often those
                rows re-render, and how heavy each one is.
              </Trap>
              <Trap title="What the console shows">
                The sample runs React Native 0.80’s real JavaScript (FlatList, memo and the renderer) under Jest with
                React Native’s test setup; the native views are its mocks, so there is no phone and no frame timing.
                The counts are real. React’s re-render rules themselves are in{' '}
                <LessonLink course="react" slug="why-rerender">
                  Why components re-render
                </LessonLink>
                .
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.jsx"
                question="Would you approve this pull request? Rows are wrapped in memo and renderItem is stable, so it says a tap no longer re-renders the list. How many rows render on one tap?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. keyExtractor is an inline arrow, so FlatList gets a new prop on every render and calls renderItem again. Each row then gets a new onOpen arrow, so memo sees a change and renders all 10. Hoist keyExtractor and pass a stable handler with the id."
              />
              <Quiz
                filename="predict.jsx"
                question="Rows are memo’d and renderItem depends on picked. Tapping Cake picks it. Is it ticked?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Yes. renderItem lists picked as a dependency, so it is a new function after the tap; FlatList re-renders and the row's picked prop changes. With an empty dependency list it would show a stale tick; that's what extraData is for when renderItem must stay the same."
              />
              <Quiz
                filename="predict.jsx"
                question="Rows are memo’d and renderItem is stable, but the items have sku instead of id and there is no keyExtractor. How many rows render when an order is added at the top?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="All 10. With no key and no id, FlatList falls back to the index, so after the insert every index holds a different item: every row's props change and memo can't skip. keyExtractor={(o) => o.sku} brings it down to 1."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
