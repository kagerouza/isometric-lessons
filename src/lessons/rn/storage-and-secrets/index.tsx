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

export default function StorageAndSecretsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="storage-and-secrets.jsx"
        steps={steps}
        outputTitle="react-native"
        legend={[
          { swatch: 'bg-stack', label: 'running now' },
          { swatch: 'bg-macro', label: 'at rest' },
          { swatch: 'bg-micro', label: 'kept safe / the fix' },
          { swatch: 'bg-webapi', label: 'readable by anyone with the files' },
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
              A mobile app runs on a device you don’t control, and <Term>everything you ship in it, and everything it
              writes to its own folder, can be read by someone who has the device or the download</Term>: a phone
              backup, a rooted or jailbroken phone, or the app package unzipped on a laptop. The two places that look
              private and aren’t are AsyncStorage and the JavaScript bundle.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="AsyncStorage">
                a plain key-value store: a file on iOS, SQLite on Android, no encryption. Fine for settings and cached
                data, not for tokens or personal data.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Keychain and Keystore">
                the OS’s encrypted stores, tied to the device. Reach them through <Code>expo-secure-store</Code> or{' '}
                <Code>react-native-keychain</Code>; put session and refresh tokens there.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="The bundle">
                every string your JavaScript uses is in it, including values the bundler inlined from{' '}
                <Code>EXPO_PUBLIC_</Code> or <Code>react-native-config</Code> variables. Hermes bytecode keeps them in a
                string table.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="The server">
                a secret key stays on a server you run. The app sends the user’s token; the server checks it and calls
                the provider with the key.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Store tokens and anything personal in the Keychain or Keystore, never in AsyncStorage.',
                'Treat every value in the app as public. A key the app needs at runtime is in the app.',
                'Keep secret keys on your server and call it from the app; ship only keys that are meant to be public, restricted by app id, bundle id or domain.',
                'Don’t rely on encoding or obfuscation: the code that decodes the key ships with it.',
                'Delete tokens from secure storage on sign-out, and prefer short-lived access tokens with a refresh token.',
                'When reviewing, search the built bundle for the secret, not the source: a variable from .env is not in the repo, and is still in the app.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="“It’s in .env, not in the code”">
                That keeps the key out of git, which is good. The bundler still writes its value into the app (quiz 1).
              </Trap>
              <Trap title="Encoding is not hiding">
                A base64 string is easy to spot and decode in one line; so is anything the app itself can decode
                (quiz 2).
              </Trap>
              <Trap title="What the compiler drops">
                Comments, code that is never used, and <Code>if (__DEV__)</Code> blocks are gone from a release
                bundle. A key behind a runtime check, such as a feature flag, stays (quiz 3).
              </Trap>
              <Trap title="What the console shows">
                The sample runs under Jest with React Native 0.80’s test setup. AsyncStorage and the Keychain are
                modelled because neither library is installed; the model AsyncStorage writes plain JSON, as the real one
                does. The build is real: esbuild inlines the variable and React Native’s own Hermes compiler, run with{' '}
                <Code>-O</Code> as release builds are, makes the bundle that is searched. The same rules on the server
                side are in{' '}
                <LessonLink course="sec" slug="secrets">
                  Secrets
                </LessonLink>
                .
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.jsx"
                question="Would you approve this pull request? It moves the maps key into .env so it isn’t in the repository or the app. Is the key in the release bundle?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="Yes, so the description is half right. .env keeps the key out of git, but EXPO_PUBLIC_ variables are inlined into the bundle at build time. A maps key can be public if it is restricted to the app; a secret one must move to your server."
              />
              <Quiz
                filename="predict.jsx"
                question="Would you approve this one? The key is now base64-encoded in the source. Is the plain key in the bundle, and what do the base64 strings in it decode to?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The plain text is gone, but the encoded string is in the string table and decodes to the key at once. No: encoding hides it from grep, not from anyone who looks."
              />
              <Quiz
                filename="predict.jsx"
                question="Four versions of the source each mention the key. Which ones still contain it after a release build with hermesc -O?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="Only the one behind a runtime check. Comments never reach the bytecode, the optimiser removes an unused constant, and __DEV__ is false in a release build so that block is removed. Date.now() < 0 can’t be decided at build time, so the code and its key ship."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
