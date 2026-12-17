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

export default function ReviewRnScreenLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="review-rn-screen.jsx"
        steps={steps}
        outputTitle="react-native"
        legend={[
          { swatch: 'bg-stack', label: 'under review now' },
          { swatch: 'bg-macro', label: 'not reviewed yet' },
          { swatch: 'bg-micro', label: 'the fix' },
          { swatch: 'bg-webapi', label: 'a problem, with its evidence' },
          { swatch: 'bg-neutral', label: 'dealt with' },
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
              A React Native screen can look finished on a simulator and still waste the JS thread, the battery and
              the user’s data, or leak a token. None of that shows by looking at the app. <Term>Review it by running
              it and counting</Term>: renders per tap, requests while the screen is covered, listeners alive after it
              is gone, what is written to disk.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="Renders">
                count how many rows render on a tap that doesn’t change them. An inline <Code>renderItem</Code> and a row
                without <Code>memo</Code> render every visible row.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Work while covered">
                count requests and timers with another screen pushed on top. Stack screens stay mounted.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Subscriptions">
                count listeners after a few visits. Anything an effect subscribes to must be removed in its cleanup.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Storage">
                look at what is written where. AsyncStorage is a plain file; tokens belong in the Keychain or Keystore.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Ask for evidence with the pull request: render counts, request counts, a profiler trace, not “it feels fast”.',
                'For every effect, check what it starts, when it stops, and whether it should run while the screen is covered or the app is in the background.',
                'For every list, check the row is memo’d, its props are stable, and its key comes from the data.',
                'For every value written to storage, check where it goes and who can read it.',
                'Check a proposed fix with the same count that found the problem.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="A fix that fixes something else">
                Pausing the interval in the background is good, but it doesn’t stop polling under another screen: the
                app is in the foreground the whole time (quiz 2).
              </Trap>
              <Trap title="memo is the part that matters here">
                With the same item objects, <Code>memo</Code> on the row is enough to skip every row (quiz 1). A stable
                renderItem also saves FlatList re-rendering its cells; an inline arrow passed to the row would undo
                both.
              </Trap>
              <Trap title="One listener is right">
                After the cleanup fix, three visits leave one listener: the screen still open (quiz 3). Zero would mean
                the open screen no longer refreshes.
              </Trap>
              <Trap title="What the console shows">
                The sample runs React Native 0.89’s real JavaScript (FlatList, Pressable, effects and the renderer)
                under Jest with React Native’s test setup. AsyncStorage, the OS’s AppState events and the stack are
                modelled, and there is no phone, so the counts are real and the timings don’t exist. Each problem has
                its own lesson:{' '}
                <LessonLink course="rn" slug="flatlist-tuning">
                  FlatList rows that re-render
                </LessonLink>
                ,{' '}
                <LessonLink course="rn" slug="screens-stay-mounted">
                  Screens stay mounted
                </LessonLink>
                ,{' '}
                <LessonLink course="rn" slug="app-state">
                  Background and foreground
                </LessonLink>{' '}
                and{' '}
                <LessonLink course="rn" slug="storage-and-secrets">
                  Storage and secrets
                </LessonLink>
                .
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.jsx"
                question="Would you approve this fix for the render count? It wraps Row in memo and leaves renderItem inline. How many rows render on a sort tap?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="0, so yes, for this count. FlatList still re-renders and calls the inline renderItem, but each Row gets the same order object, so memo skips it. Making renderItem stable too saves the cells’ work."
              />
              <Quiz
                filename="predict.jsx"
                question="Would you approve this fix for the polling? The interval now stops when the app goes to the background. How many requests in a minute with Details on top?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Still 60, so no. The app never left the foreground; the screen was only covered. Tie the interval to focus (useFocusEffect), and keep the background pause if you want it as well."
              />
              <Quiz
                filename="predict.jsx"
                question="Would you approve this fix for the listeners? The effect now removes its subscription. After three visits, with the last still open, how many requests on one return to the app?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="1, from the screen that is still open: yes. The two closed visits removed their listeners in the cleanup."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
