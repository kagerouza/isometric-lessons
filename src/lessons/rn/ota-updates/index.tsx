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

export default function OtaUpdatesLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="ota-updates.jsx"
        steps={steps}
        outputTitle="react-native"
        legend={[
          { swatch: 'bg-stack', label: 'running now / the update in flight' },
          { swatch: 'bg-macro', label: 'installed, at rest' },
          { swatch: 'bg-micro', label: 'works / the fix' },
          { swatch: 'bg-webapi', label: 'a crash / a bad rollout' },
          { swatch: 'bg-neutral', label: 'not there' },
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
              A React Native app is two things shipped separately: a native binary that goes through the App Store and
              Google Play, and a JavaScript bundle that runs inside it. Over-the-air updates replace the bundle without
              a store release. <Term>The bundle can change; the binary it runs in stays whatever the user
              installed</Term>, and phones in the wild run many binary versions at once.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="What only a binary can change">
                native modules and their methods, permissions, the React Native and SDK versions, icons, splash screens
                and anything in Info.plist or AndroidManifest.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="What an OTA update can change">
                JavaScript and assets: screens, logic, copy, styles, images, as long as they only call native code
                the binary already has.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Runtime version">
                a label for the native side. Each update carries one, and a phone only takes updates for its own. In
                Expo it is <Code>runtimeVersion</Code>; the <Code>fingerprint</Code> policy computes it from the native
                files so it can’t be forgotten.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="What a mismatch does">
                JavaScript asks for a native module the binary lacks: <Code>getEnforcing</Code> throws, and a throw at
                launch is a crash on every phone with the older binary.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Change the runtime version with every native change, or let a fingerprint compute it; never hand-label a native change as compatible.',
                'Ship native features through the store first; an OTA update can turn them on later for phones that have the new binary.',
                'For a native module that may be missing, use TurboModuleRegistry.get and a fallback, not getEnforcing.',
                'Roll updates out to a small share of users first and watch crash rates before going to everyone.',
                'Test an update on the oldest binary it targets, not only on your own phone.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="The label is a promise">
                A runtime version check only works if the version changes when native code does. An update labelled
                1.0 that calls a module added on the same branch crashes every 1.0 phone (quiz 1).
              </Trap>
              <Trap title="Moving the crash isn’t fixing it">
                Calling <Code>getEnforcing</Code> later, in the handler, lets the app start but crashes on the first tap
                (quiz 3). Check for the module with <Code>get</Code> and offer a fallback (quiz 2).
              </Trap>
              <Trap title="Your phone is up to date">
                Developers and testers run the newest binary, so a mismatch never shows on their phones. It shows on
                the phones of users who didn’t update.
              </Trap>
              <Trap title="What the console shows">
                The sample runs React Native 0.80’s real JavaScript under Jest; <Code>TurboModuleRegistry</Code> and its
                error message are React Native’s own. Each binary’s native modules are modelled by adding them to the
                test setup’s <Code>NativeModules</Code>, and the OTA service is modelled in a few lines; there is no
                phone and no store. The same problem on the web is in{' '}
                <LessonLink course="ship" slug="two-versions-at-once">
                  Two versions at once
                </LessonLink>
                .
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.jsx"
                question="Would you approve this pull request? It ships a checkout hotfix as an OTA update with runtimeVersion 1.0, so only 1.0 phones get it. The same branch also uses a Haptics module added on the native side. What happens on a 1.0 phone?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="It crashes. The runtime check passes because the label says 1.0, but binary 1.0 was built before Haptics existed. Native changes need a new binary and a new runtime version; ship the hotfix without the Haptics call."
              />
              <Quiz
                filename="predict.jsx"
                question="The same JS bundle runs on binary 1.0 (no Scanner) and 1.1. What does the scan button do on each?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="get returns null instead of throwing, so 1.0 falls back to typing the code and 1.1 scans. That is how one bundle can serve both binaries."
              />
              <Quiz
                filename="predict.jsx"
                question="Two ways to write the 1.1 bundle, both run on binary 1.0. Each starts, then the user taps Scan. What prints?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="eager throws at start, before any screen. lazy shows the home screen and then throws on the tap. Calling getEnforcing later only moves the crash; get with a fallback removes it."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
