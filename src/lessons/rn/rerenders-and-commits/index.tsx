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

export default function RerendersAndCommitsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="rerenders-and-commits.jsx"
        steps={steps}
        outputTitle="react-native"
        legend={[
          { swatch: 'bg-stack', label: 'rendering or changing now' },
          { swatch: 'bg-macro', label: 'state or native view at rest' },
          { swatch: 'bg-micro', label: 'skipped / updated / the fix' },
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
              An update has two halves. <Term>Render</Term> calls your components on the JS thread and builds a new
              tree. <Term>Commit</Term> compares it with the old tree and sends only the differences to the native
              views. Many renders can end in one small commit, or none. The commit decides what the screen shows; the
              renders decide how long the JS thread was busy getting there.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="What re-renders">
                the component whose state changed and everything it returns, unless a child is in <Code>memo</Code> and
                gets props that are <Code>===</Code> the last ones. Every context consumer re-renders when the
                provider’s value is a new object.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="What skips">
                <Code>memo</Code> children with the same props, and a state update to the same value (
                <Code>setN(0)</Code> when n is already 0).
              </KeyItem>
              <KeyItem swatch="bg-macro" name="What reaches native">
                only changed props and text on host views (View, Text, Image). An identical style object, new or not,
                changes nothing there.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Measure first: count renders (as here) or use the React DevTools profiler on the slow screen.',
                'Define constant style objects once, outside the component or in StyleSheet.create.',
                'useMemo an object only with the dependencies it really uses; a dependency that changes every time makes it new every time.',
                'Memo the context value (useMemo) or split the context, so unrelated state doesn’t re-render every consumer.',
                'Put state as low as it can go: state used by one Text shouldn’t live at the top of the screen.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="memo and context">
                memo compares props only. A memo component that reads a context re-renders whenever the provider gets a
                new value object, whatever its props (quiz 1).
              </Trap>
              <Trap title="useMemo with the wrong dependency">
                A style in <Code>useMemo</Code> that lists a value it doesn’t use is rebuilt every time that value
                changes, and a memo child renders again (quiz 3).
              </Trap>
              <Trap title="What the console shows">
                The components, memo and the renderer are React Native 0.80’s real JavaScript; the native views are test
                mocks, so “native changes” compares the host tree before and after the tap. There is no phone and no
                frame timing: the counts are real, how long they take isn’t shown. React’s own rules are in{' '}
                <LessonLink course="react" slug="why-rerender">
                  Why components re-render
                </LessonLink>{' '}
                and{' '}
                <LessonLink course="react" slug="render-commit">
                  Render and commit
                </LessonLink>
                .
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.jsx"
                question="Would you approve this pull request? It wraps Row in memo “so typing in the search box stops re-rendering it”. How many times does Row render when one letter is typed?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. Row reads Theme, and the provider gets a new { color } object on every Screen render, so every consumer re-renders whatever memo says. Make the value once (outside the component or with useMemo) and Row renders 0 times."
              />
              <Quiz
                filename="predict.jsx"
                question="The button sets n to 0, which it already is. How many renders do two presses cause?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="0. React compares the new state with Object.is and bails out when it’s the same, so nothing renders and nothing is committed."
              />
              <Quiz
                filename="predict.jsx"
                question="Badge is in memo and its style is in useMemo with n as a dependency. How many times does Badge render on one tap?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="1. The tap changes n, so useMemo builds a new object, and memo sees a new style. The style never uses n: an empty dependency list, or a constant outside the component, gets it to 0."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
