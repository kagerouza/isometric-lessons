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

export default function NativeDriverLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="native-driver.jsx"
        steps={steps}
        outputTitle="react-native"
        legend={[
          { swatch: 'bg-stack', label: 'running now' },
          { swatch: 'bg-macro', label: 'a value at rest' },
          { swatch: 'bg-micro', label: 'off the JS thread / drawn' },
          { swatch: 'bg-webapi', label: 'blocked / dropped' },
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
              An animation is a new value every frame. The question is who computes it.{' '}
              <Term>With the JS driver, JavaScript computes every frame, so every frame waits for the JS thread; with
              the native driver, JavaScript describes the animation once and the UI thread plays it.</Term> A busy JS
              thread then delays your app’s logic, but not the animation on screen.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="JS driver">
                a frame callback per frame: compute the value, send it to the view. If JS is busy, frames are skipped
                and the value jumps to where the curve should be by now.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Native driver">
                <Code>useNativeDriver: true</Code>. Animated turns the value and its interpolations into native nodes
                and, for timing, sends the whole precomputed curve in one call.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Who owns the value">
                during a native animation the value lives on the native side; JS’s copy doesn’t move. A JS listener
                makes native send every frame back over to JS, which puts work on the JS thread again.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="What it can’t drive">
                anything that needs layout: <Code>width</Code>, <Code>height</Code>, <Code>top</Code>, margins,
                flex. Animate <Code>transform</Code> (scale, translate) and <Code>opacity</Code> instead.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Pass useNativeDriver: true to every Animated.timing, spring and decay that only touches transform, opacity or colours.',
                'Fake size and position changes with transform: scale and translate rather than animating width or top.',
                'Don’t add a JS listener to a native-driven value unless you need it; read the value in the end callback instead.',
                'Prefer Animated.loop over restarting an animation from its end callback: a loop of a native animation stays native.',
                'Keep heavy JS work (parsing, big state updates) out of the moments an animation must look smooth, or schedule it after with InteractionManager or a timeout.',
                'For gesture-driven or layout animations, use a library that runs worklets on the UI thread (Reanimated) instead of the JS driver.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Sequences go back through JS">
                <Code>Animated.sequence</Code> starts each step from JavaScript when the previous one ends (quiz 1). If
                JS is busy at that moment, the gap shows. <Code>Animated.loop</Code> of one native animation is sent
                once with its iteration count (quiz 2).
              </Trap>
              <Trap title="A JS-driven animation can skip itself">
                The JS driver computes the value from the clock, so if JS is busy for longer than the animation, the
                first frame it gets is already the end: no animation at all (quiz 3).
              </Trap>
              <Trap title="Unsupported props only log">
                With <Code>useNativeDriver: true</Code> on <Code>width</Code>, React Native 0.89 logs “Style property
                ’width’ is not supported by native animated module”. Read the console when an animation doesn’t move.
              </Trap>
              <Trap title="What the console shows">
                Animated and its native-driver code path are React Native 0.89’s real JavaScript, run under Jest;
                NativeAnimatedModule is React Native’s test mock, so the sample counts the calls JS makes into it. There
                is no UI thread and no screen: the frame clock is a 16 ms timer, a busy JS thread is the clock moving
                without any timer running, and values are animated without a view. Why one busy thread matters is
                in{' '}
                <LessonLink course="rn" slug="two-threads">
                  The JS thread and the UI thread
                </LessonLink>
                .
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.jsx"
                question="Would you approve this pull request? Every step uses the native driver, so it says the whole intro runs on the UI thread. How many times does JS start a native animation?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="Three times, and two of them happen later, from JS. Each step plays on the UI thread, but sequence starts the next one in JavaScript when the previous one reports it has ended. If JS is busy then, the intro pauses between steps. Approve with that caveat, or keep JS work out of the intro."
              />
              <Quiz
                filename="predict.jsx"
                question="The same 100 ms native animation, now in Animated.loop with iterations: 3. How many native starts?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="One. A loop around a single native animation is sent to native once with iterations: 3, and native repeats it without asking JS."
              />
              <Quiz
                filename="predict.jsx"
                question="A 160 ms JS-driven fade starts as a screen mounts, and the mount keeps JS busy for 1 s. What does the view get?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="One frame, already at 1. The JS driver computes the value from elapsed time; by the first free frame 1000 ms have passed, so the fade is over before it was drawn. With the native driver the UI thread would play it during the busy second."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
