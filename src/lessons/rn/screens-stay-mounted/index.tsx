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

export default function ScreensStayMountedLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="screens-stay-mounted.jsx"
        steps={steps}
        outputTitle="react-native"
        legend={[
          { swatch: 'bg-stack', label: 'on screen, running' },
          { swatch: 'bg-macro', label: 'mounted, covered' },
          { swatch: 'bg-micro', label: 'work that should run / the fix' },
          { swatch: 'bg-webapi', label: 'work for a screen nobody sees' },
          { swatch: 'bg-neutral', label: 'cleared, unmounted' },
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
              On the web, leaving a page unmounts it. In a React Native stack it doesn’t: <Term>push draws the new
              screen on top and keeps the old one mounted</Term>, so the user can swipe back to it instantly. Its state
              survives, and so do its timers, subscriptions and listeners. An effect that cleans up on unmount is
              correct and still runs for a screen nobody can see.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="Mounted is not visible">
                a stack screen under another one is still in the tree. Its effects have not cleaned up and its
                components can still re-render.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="What keeps running">
                <Code>setInterval</Code> polling, WebSocket and location subscriptions, sensor listeners, animations
                in a loop: anything started in a mount-only effect.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Focus">
                navigators tell a screen when it gains and loses focus. React Navigation’s{' '}
                <Code>useFocusEffect</Code> runs an effect on focus and its cleanup on blur;{' '}
                <Code>useIsFocused</Code> gives the flag.
              </KeyItem>
              <KeyItem swatch="bg-neutral" name="Unmount still happens">
                pop, reset or a tab navigator’s <Code>unmountOnBlur</Code>-style options do unmount, and the ordinary
                cleanup runs then.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Ask of every effect on a screen: should this run while the screen is covered? Polling, live data and sensors usually shouldn’t.',
                'Start work that is only for the user on focus and stop it on blur (useFocusEffect with a cleanup); keep mount effects for setup that must survive.',
                'Refetch on focus if the data can go stale while the user is elsewhere, instead of polling in the background.',
                'Tabs keep every visited tab mounted too: the same rules apply to a tab the user left.',
                'When reviewing, count what runs under a covered screen (requests, renders, listeners), not only whether it cleans up on unmount.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="“It cleans up, so no leak”">
                The cleanup is right and never runs while the screen sits under another one. Twelve requests a minute
                for a list nobody sees (quiz 1) is a leak of battery and data, not of memory.
              </Trap>
              <Trap title="Focus effects run every time">
                An effect keyed on focus runs on every return to the screen: three focuses, three fetches (quiz 3).
                That is usually what you want for fresh data, but not for one-off setup.
              </Trap>
              <Trap title="Pop does unmount">
                The screen on top is removed when the user goes back, and its cleanup runs at once (quiz 2). The
                problem is only the screens underneath.
              </Trap>
              <Trap title="What the console shows">
                The sample runs React Native 0.80’s real JavaScript (the components, effects and renderer) under Jest
                with React Native’s test setup. The stack navigator is modelled in a few lines because React
                Navigation isn’t installed, and timers are Jest’s fake timers, so a minute passes instantly. There is
                no phone. Effect timing itself is in{' '}
                <LessonLink course="react" slug="effect-timing">
                  When effects run
                </LessonLink>
                .
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.jsx"
                question="Would you approve this pull request? Orders polls every 5 seconds and the effect returns clearInterval, so it says there is no leak. How many polls run in a minute on the details screen?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="12, so no. The cleanup only runs on unmount, and pushing Details keeps Orders mounted underneath. Start the interval on focus and clear it on blur (useFocusEffect), or refetch when the screen comes back."
              />
              <Quiz
                filename="predict.jsx"
                question="Details starts a 1-second interval. The user opens it and goes back. What prints, and how many ticks run in the next 10 seconds?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Pop unmounts the top screen, so its cleanup runs at once and the interval is cleared: no ticks. Only screens left underneath keep running."
              />
              <Quiz
                filename="predict.jsx"
                question="Orders fetches in an effect keyed on focused. The user opens a detail and comes back, twice. How many fetches?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="3: once on first focus and once on each return. Focus effects run every time the screen comes back, which is right for refreshing data and wrong for one-off setup."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
