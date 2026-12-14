import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function ViewsAreNativeLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="views-are-native.jsx"
        steps={steps}
        outputTitle="react-native"
        legend={[
          { swatch: 'bg-stack', label: 'created now' },
          { swatch: 'bg-macro', label: 'a style or view at rest' },
          { swatch: 'bg-micro', label: 'the style that applies' },
          { swatch: 'bg-webapi', label: 'gets nothing it expected' },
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
              React Native doesn’t render HTML. <Term>Each host component becomes a native view</Term> (a View, a native
              text view, an image view), and <Term>each view gets only the style you pass it</Term>. There are no
              selectors, no cascade and no inheritance between views. Text is the one exception: Text inside Text
              becomes a single native text with spans, and the spans inherit from the outer Text.
            </p>
            <KeyList>
              <KeyItem swatch="bg-micro" name="Style arrays">
                <Code>style={'{[a, b, cond && c]}'}</Code> merges left to right; the later object wins per property, and{' '}
                <Code>false</Code>, <Code>null</Code> and <Code>undefined</Code> entries are skipped.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="No cascade">
                <Code>color</Code> or <Code>fontFamily</Code> on a View is not passed to the Text inside it. Put a
                shared text style on every Text, or make an app-wide Text component.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Flexbox by default">
                every View lays out its children with Yoga: <Code>flexDirection: 'column'</Code>,{' '}
                <Code>alignItems: 'stretch'</Code>, <Code>flexShrink: 0</Code>. No <Code>display: block</Code>, no
                floats, no grid.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Put every string inside a <Text>; a bare string in a View is an error on a phone.',
                'Build a few app components (AppText, Title) that carry the font and colour, instead of hoping they cascade.',
                'Combine styles with arrays and put the override last; use cond && style for optional pieces.',
                'Keep style objects outside the component or in StyleSheet.create, so they aren’t new on every render.',
                'Expect column layout: rows need flexDirection: "row", and children don’t shrink unless you say so.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="The font that never arrives">
                Setting <Code>fontFamily</Code> on a screen’s root View changes nothing on the Text below it (quiz 1).
              </Trap>
              <Trap title="undefined still overrides">
                An object with <Code>padding: undefined</Code> later in the array replaces an earlier padding with
                undefined (quiz 3). Leave the key out instead.
              </Trap>
              <Trap title="A string in a View">
                <Code>{'<View>hello</View>'}</Code> crashes on a phone with “Text strings must be rendered within a
                &lt;Text&gt; component”. The Jest mocks used here don’t check for it, so the sample can’t show the
                error.
              </Trap>
              <Trap title="What the console shows">
                StyleSheet and the renderer are React Native 0.80’s real JavaScript; the native views are test mocks, so
                the output shows the props each view receives. Inheritance between nested Text and all layout (Yoga)
                happen in native code, which Jest doesn’t have, so there are no sizes or colours on screen to print.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.jsx"
                question="Would you approve this pull request? It sets fontFamily once on the root View “so every Text uses Inter”. What font does the title get?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. The View gets fontFamily, and Text never reads it: there is no cascade from a View. The title stays in the default font. Use a shared AppText component, or set the font on each Text style."
              />
              <Quiz
                filename="predict.jsx"
                question="A button’s style array: red first, then the button style, a disabled flag that is false, and primary last. What does flatten give?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Blue with padding 12. Each later object overrides the earlier one per property, so red loses to gray and gray to blue; false is skipped."
              />
              <Quiz
                filename="predict.jsx"
                question="A later style sets padding to undefined. What is left after flattening?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="padding is undefined: the key exists in the later object, so it replaces 8. Spread a style or build it so that the key is missing when you don’t want to override."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
