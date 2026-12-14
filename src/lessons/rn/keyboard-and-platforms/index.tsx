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

export default function KeyboardAndPlatformsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="keyboard-and-platforms.jsx"
        steps={steps}
        outputTitle="react-native"
        legend={[
          { swatch: 'bg-stack', label: 'running now' },
          { swatch: 'bg-macro', label: 'at rest' },
          { swatch: 'bg-micro', label: 'visible / the fix' },
          { swatch: 'bg-webapi', label: 'covered / missed' },
          { swatch: 'bg-neutral', label: 'never happens here' },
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
              The keyboard is a native view that slides over the bottom of your screen. <Term>React Native doesn’t move
              anything out of its way by itself: you get keyboard events and a KeyboardAvoidingView, and the two
              platforms send different events and handle the window differently.</Term> One file serves both, with{' '}
              <Code>Platform.OS</Code> and <Code>Platform.select</Code> where they differ.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="iOS">
                sends <Code>keyboardWillShow</Code> before the keyboard animates and <Code>keyboardDidShow</Code> after.
                The window keeps its size, so something has to add padding or move the content.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Android">
                sends only the Did events. With React Native’s default <Code>windowSoftInputMode=adjustResize</Code>,
                Android shrinks the window, so the layout already ends above the keyboard.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="KeyboardAvoidingView">
                compares its own frame with the keyboard’s top edge and adds that overlap as padding, height or
                position. Its frame is relative to its parent, so content above it (a header) needs{' '}
                <Code>keyboardVerticalOffset</Code>.
              </KeyItem>
              <KeyItem swatch="bg-neutral" name="Platform.select">
                picks <Code>ios</Code> or <Code>android</Code>, then <Code>native</Code>, then <Code>default</Code>.
                For bigger differences, <Code>File.ios.js</Code> and <Code>File.android.js</Code> are picked by the
                bundler.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Use behavior="padding" on iOS; on Android leave it out unless the window doesn’t resize.',
                'Set keyboardVerticalOffset to the height of everything above the view (a navigation header, a status bar area).',
                'Listen to keyboardDidShow and keyboardDidHide for logic that must run on both platforms; Will events are iOS only.',
                'Remove every Keyboard listener in the effect’s cleanup: subscription.remove().',
                'Put long forms in a ScrollView with keyboardShouldPersistTaps="handled" so a tap on a button doesn’t only close the keyboard.',
                'Test with the real keyboard on a real phone of each platform, including a small screen.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="The header is not in the frame">
                Under a 100 px header, the view’s frame starts at 0 of its parent, so it computes 100 px too little
                padding and the input stays covered (quiz 1).
              </Trap>
              <Trap title="Edge-to-edge Android">
                An app drawn edge-to-edge (the default when targeting Android 15) doesn’t get resized by adjustResize, so
                the keyboard covers content there too. Check on a current Android before dropping the behavior.
              </Trap>
              <Trap title="Listeners outlive screens">
                <Code>Keyboard.addListener</Code> in an effect with no cleanup keeps running after the screen unmounts.
                Visit twice and every keyboard event runs the handler twice (quiz 3).
              </Trap>
              <Trap title="What the console shows">
                Platform, Keyboard and KeyboardAvoidingView are React Native 0.80’s real JavaScript under Jest. The native
                side is modelled: the layout and keyboard events each OS sends are emitted by the test, and the window
                resize on Android is the OS’s job, not shown here. The console is the iOS run; the last step quotes the same
                file run as Android. More on what a View is on each platform in{' '}
                <LessonLink course="rn" slug="views-are-native">
                  Views are native
                </LessonLink>
                .
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.jsx"
                question="Would you approve this pull request? The chat sits under a 100 px header, and the PR wraps it in a KeyboardAvoidingView with behavior padding. How much of the input does the keyboard still cover?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="100 px, the height of the header. The view’s frame is measured inside the screen, below the header, so it thinks it ends 100 px higher than it does on screen. Add keyboardVerticalOffset={100} (or the real header height) and the padding becomes 336."
              />
              <Quiz
                filename="predict.jsx"
                question="Run as Android. Platform.select has ios and native keys. Which behavior does the view get, and what is its height once the keyboard shows?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Android has no android key here, so select falls back to native: height. The height behavior sets height to the frame's starting height minus the overlap: 844 − 336 = 508."
              />
              <Quiz
                filename="predict.jsx"
                question="The composer adds a Keyboard listener in useEffect with no cleanup. The user opens it, leaves, comes back, and the keyboard shows once. How many times does the listener run?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="Twice: once for the screen still on screen and once for the one that unmounted, which still holds its listener and its state setter. Return () => sub.remove() from the effect, with sub = Keyboard.addListener(...)."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
