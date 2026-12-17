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

export default function ScrollviewVsFlatlistLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="scrollview-vs-flatlist.jsx"
        steps={steps}
        outputTitle="react-native"
        legend={[
          { swatch: 'bg-stack', label: 'rendering now' },
          { swatch: 'bg-macro', label: 'data or props at rest' },
          { swatch: 'bg-micro', label: 'kept mounted / the fix' },
          { swatch: 'bg-webapi', label: 'rendered for nothing' },
          { swatch: 'bg-neutral', label: 'unmounted' },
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
              A ScrollView is a box that scrolls: whatever children you give it are rendered, laid out and turned into
              native views, all of them, before the first frame. FlatList takes data instead of elements and decides
              which rows exist. <Term>It keeps a window of rows mounted around what is on screen, measured in screens,
              and unmounts the rest</Term>, leaving blank space of the right size in their place.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="initialNumToRender">
                rows rendered before anything is measured: 10 by default. These rows are never unmounted, so scrolling
                back to the top is instant.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="windowSize">
                how much stays mounted, in screens: 21 by default (10 above, the visible one, 10 below). The sample uses
                5 to keep the numbers small. Bigger means fewer blank flashes and more memory.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Batches">
                the window fills in batches of <Code>maxToRenderPerBatch</Code> (10) rows, one batch every{' '}
                <Code>updateCellsBatchingPeriod</Code> (50 ms), so the JS thread stays free for taps in between.
              </KeyItem>
              <KeyItem swatch="bg-neutral" name="getItemLayout">
                with fixed-height rows, tells FlatList where row n is without rendering it, so it can jump straight to
                row 150 and skip measuring every row on the way.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Use ScrollView for content that is short and bounded: a form, a settings screen, a dozen cards.',
                'Use FlatList (or SectionList) for anything that comes from data and can grow: feeds, search results, messages.',
                'Put headers and footers in ListHeaderComponent and ListFooterComponent, never a FlatList inside a vertical ScrollView.',
                'Keep state a row must not lose (a tick, a draft) in the data or a parent, not in the row: rows unmount.',
                'Set onEndReachedThreshold explicitly and guard the fetch, so a short first page or a repeat call loads one page, not several.',
                'Add getItemLayout when rows have a fixed height.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="A FlatList inside a ScrollView">
                The outer ScrollView lets the list grow as tall as its content, so the whole list counts as visible and
                every row renders (quiz 1). In a development build React Native logs “VirtualizedLists should never be
                nested inside plain ScrollViews”; the Jest mock of ScrollView doesn’t, so the sample shows the count.
              </Trap>
              <Trap title="Rows forget">
                A row scrolled out of the window is unmounted, and its <Code>useState</Code> goes with it. Scroll back
                and it mounts fresh (quiz 2).
              </Trap>
              <Trap title="onEndReached before any scroll">
                If the first page is shorter than the screen plus the threshold, the list is already “at the end” and
                asks for page 2 on mount (quiz 3). With no <Code>onEndReachedThreshold</Code> at all, 0.89 only fires
                within 2 px of the end, even though the docs give 2 screens as the default.
              </Trap>
              <Trap title="What the console shows">
                The sample runs React Native 0.89’s real ScrollView, FlatList and VirtualizedList under Jest with React
                Native’s test setup. There is no phone: the layout and scroll events native would send are sent by the
                test, and fake timers run FlatList’s batches. The counts are real; there are no frame times. Keeping the
                rows FlatList does render from re-rendering is the next lesson,{' '}
                <LessonLink course="rn" slug="flatlist-tuning">
                  FlatList rows that re-render
                </LessonLink>
                .
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.jsx"
                question="Would you approve this pull request? It puts the FlatList inside a ScrollView so the header scrolls away with the list. How many of the 300 rows render?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. Inside the ScrollView the list is as tall as its content, so its window covers every row and all 300 render, in batches, as if it were a ScrollView. Pass the header as ListHeaderComponent instead and the window works again."
              />
              <Quiz
                filename="predict.jsx"
                question="Row 5 keeps a tick in useState. Tap it, scroll far down, scroll back. What does row 5 show?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The tick is gone. At y 4000 row 5 is outside the window, so FlatList unmounts it and its state is thrown away; back at the top it mounts again with useState(false). Keep the ticked ids in the parent (and pass extraData) instead."
              />
              <Quiz
                filename="predict.jsx"
                question="The first page has 20 rows of 50 on an 800-tall list, with onEndReachedThreshold={0.5}. How many times does it ask for the next page before the user scrolls?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="Once. The content is 1000 tall and the screen 800, so the end is 200 away, inside the 400 the threshold allows. Real pages should fill more than a screen, and the handler should ignore calls while a page is loading."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
