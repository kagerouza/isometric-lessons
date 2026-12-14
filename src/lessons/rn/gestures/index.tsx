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

export default function GesturesLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="gestures.jsx"
        steps={steps}
        outputTitle="react-native"
        legend={[
          { swatch: 'bg-stack', label: 'running now' },
          { swatch: 'bg-macro', label: 'at rest' },
          { swatch: 'bg-micro', label: 'no render / off the JS thread' },
          { swatch: 'bg-webapi', label: 'work for nothing / waiting' },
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
              A drag is a stream of touch events, 60 to 120 a second. <Term>With PanResponder, every one of them is
              handled in JavaScript</Term>: the event crosses to the JS thread, your handler runs, and whatever it
              changes goes back to native. That is fine while the JS thread is free, and it is the first thing to stutter
              when it isn’t.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="setState per move">
                re-renders the component (and every child that isn’t memo’d) for each move. The cost grows with what
                hangs below the state.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="An Animated value">
                <Code>x.setValue(dx)</Code> or <Code>Animated.event([null, {'{ dx: x }'}])</Code> moves the view with
                no React render. The handler still runs in JS for every move.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="A busy JS thread">
                moves that arrive while JS is busy wait in line and then run back to back: the view stands still, then
                jumps.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="On the UI thread">
                React Native Gesture Handler recognises gestures natively, and with Reanimated the move callback is a
                worklet that runs on the UI thread. JS is only told when something it cares about happens.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Never call setState on every move of a drag; drive the view with an Animated value instead.',
                'Keep state that a drag changes as low in the tree as possible, and memo what hangs below it.',
                'Commit the result to React state once, in onPanResponderRelease, not while the finger moves.',
                'Animated.event with useNativeDriver: true only works on native events such as onScroll, not inside PanResponder.',
                'For drags, swipes and pinches that must stay smooth while JS works, use Gesture Handler with Reanimated.',
                'Profile a drag on a real low-end Android phone: that is where the JS thread is busiest.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="State in the wrong place">
                A slider whose value lives in the screen re-renders the whole screen on every move: 10 moves, 30 rows,
                300 row renders (quiz 1).
              </Trap>
              <Trap title="The native driver in a PanResponder">
                <Code>Animated.event(..., {'{ useNativeDriver: true }'})</Code> returns an object for attaching to a
                native event, not a function, so PanResponder throws{' '}
                <Code>config.onPanResponderMove is not a function</Code> on the first move (quiz 2).
              </Trap>
              <Trap title="Two setStates are one render">
                Updates in one event handler are batched, so setting x and y per move is one render per move, not two
                (quiz 3). It is still one per move.
              </Trap>
              <Trap title="What the console shows">
                PanResponder, Animated and React’s updates are React Native 0.80’s real JavaScript under Jest. The touches
                are built by the test in the shape the responder system would deliver them, and the pile-up is the
                waiting moves sent back to back. Gesture Handler and Reanimated aren’t installed here, so the last step is
                described, not run. Why a busy JS thread hurts is in{' '}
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
                question="Would you approve this pull request? The slider’s value lives in the screen’s state so the 30-row price list can filter as you drag. How many row renders does a 10-move drag cost?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="300: every move sets the screen’s state, so the screen and all 30 rows render 10 times. Don’t approve: keep the drag in an Animated value or local state, memo the rows, and set the filter on release or debounced."
              />
              <Quiz
                filename="predict.jsx"
                question="The move handler is Animated.event with useNativeDriver: true. What happens on the first move?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="It throws. With the native driver, Animated.event returns an AnimatedEvent to attach to a native event prop like onScroll. PanResponder’s move events are JavaScript calls, so it tries to call that object. Use useNativeDriver: false here."
              />
              <Quiz
                filename="predict.jsx"
                question="The card keeps x and y in two useState calls and sets both on every move. How many renders for 10 moves?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="10. React batches the two updates from one handler into one render, so it is one render per move, not two. That is still a render for every move; an Animated.ValueXY would make it zero."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
