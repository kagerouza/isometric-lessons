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

export default function AppStateLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="app-state.jsx"
        steps={steps}
        outputTitle="react-native"
        legend={[
          { swatch: 'bg-stack', label: 'running now / an event arriving' },
          { swatch: 'bg-macro', label: 'at rest or suspended' },
          { swatch: 'bg-micro', label: 'fresh / the fix' },
          { swatch: 'bg-webapi', label: 'stale data on screen' },
          { swatch: 'bg-neutral', label: 'removed' },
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
              A phone app is not closed when the user leaves it; it goes to the background and, soon after, the OS
              suspends it. <Term>While suspended, no JavaScript runs: no timers, no network callbacks, no
              renders.</Term> When the user comes back, the app resumes exactly where it stopped, with data that may be
              minutes or days old. <Code>AppState</Code> is how the app finds out that this happened.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="The states">
                <Code>active</Code> (in front, being used), <Code>background</Code> (another app or the home screen is
                in front) and, on iOS, <Code>inactive</Code> for the moments in between: Control Center, an incoming
                call, the app switcher.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Suspended, not stopped">
                timers don’t fire in the background and don’t catch up on return; an interval just carries on with the
                time it had left. Sockets the OS closed stay closed until you reconnect.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="The fix">
                subscribe with <Code>AppState.addEventListener('change', …)</Code>, and on a move back to{' '}
                <Code>active</Code> refresh what can go stale (data, a session, a socket). Pause what shouldn’t run
                while away.
              </KeyItem>
              <KeyItem swatch="bg-neutral" name="Clean up">
                <Code>addEventListener</Code> returns a subscription; call <Code>remove()</Code> in the effect’s cleanup.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Assume any screen can be suspended for hours between two lines of your code; anything time-based must be checked again on return.',
                'On a move to active, refresh data that can go stale (with a minimum age, so quick switches don’t refetch), and reconnect sockets.',
                'Refresh on a move from background to active, not on every active: iOS reports inactive → active for Control Center and calls.',
                'Remove every AppState subscription in the effect’s cleanup.',
                'Don’t rely on background JavaScript for important work: use the platform’s background tasks or push notifications, which have their own limits.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="A listener per visit">
                A subscription with no cleanup outlives the screen. Open the screen three times and one return to the
                app refreshes three times, from screens that no longer exist (quiz 1).
              </Trap>
              <Trap title="inactive is not background">
                Pulling down Control Center or taking a call sends <Code>inactive</Code>, then <Code>active</Code>.
                Checking only for <Code>active</Code> refreshes for those too; remember the previous state (quiz 2).
              </Trap>
              <Trap title="The interval looks like a fix">
                A 30-second poll suggests the data is never older than 30 s. After a suspension it is as old as the time
                away, until the next tick (step 6).
              </Trap>
              <Trap title="What the console shows">
                The sample runs React Native 0.89’s real JavaScript (the components, effects and renderer) under Jest
                with React Native’s test setup, which mocks AppState: the sample plays the OS, delivering change events
                to the live listeners and moving the clock without running timers, which is what a suspended app sees.
                There is no phone; on Android the timing of suspension differs, the rules don’t. Effect cleanup itself
                is in{' '}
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
                question="Would you approve this pull request? Prices subscribes to AppState and refreshes when the app becomes active. The user opens Prices three times, going back each time, then switches apps and returns. How many refreshes?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="3, so no. The effect never removes its subscription, so each visit leaves a listener behind, still running after the screen unmounted. Keep the subscription and return () => sub.remove()."
              />
              <Quiz
                filename="predict.jsx"
                question="Prices refreshes only on a move from background to active. The user opens Control Center, closes it, then switches apps and comes back. How many refreshes?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="1. Control Center is inactive → active, which the previous-state check ignores; only background → active refreshes."
              />
              <Quiz
                filename="predict.jsx"
                question="Prices reloads on return only if its data is older than 30 seconds. The user leaves for 20 seconds, then for 50. What prints?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="load on mount, no load after 20 s (the data is 20 s old), and a load after 50 s. A minimum age keeps quick app switches from refetching."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
