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

export default function TwoThreadsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="two-threads.jsx"
        steps={steps}
        outputTitle="react-native"
        legend={[
          { swatch: 'bg-stack', label: 'running now / in flight' },
          { swatch: 'bg-macro', label: 'waiting / at rest' },
          { swatch: 'bg-micro', label: 'on time / off the JS thread' },
          { swatch: 'bg-webapi', label: 'JS thread blocked / frame lost' },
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
              A React Native app has two threads that matter. <Term>The JS thread runs your JavaScript</Term>: renders,
              effects, event handlers, timers. <Term>The UI thread draws and receives touches</Term>, and wants a frame
              every 16 ms. The UI thread never waits for JS to draw what it already has; but anything that needs your
              code, such as a tap’s <Code>onPress</Code> or the next value of a JS animation, waits until the JS thread
              is free.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="One task at a time">
                the JS thread runs one task to the end before the next. A long render or a big <Code>JSON.parse</Code>{' '}
                holds back every tap, timer and JS-driven frame queued behind it.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="What waits">
                touch handlers, <Code>setTimeout</Code> callbacks, promise callbacks, and <Code>Animated</Code>{' '}
                animations with <Code>useNativeDriver: false</Code>.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="What doesn’t">
                scrolling a ScrollView, the native press highlight, and <Code>Animated</Code> animations with{' '}
                <Code>useNativeDriver: true</Code>: they run on the UI thread once started.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Treat anything over a few milliseconds on the JS thread as a dropped frame waiting to happen.',
                'Use useNativeDriver: true for opacity and transform animations; those are the props it supports.',
                'Split long work into chunks that each give the thread back (setTimeout between chunks), or move it to native code.',
                'Don’t start heavy work in onPress before the UI responds: update state first, do the work after.',
                'Measure on a real, slow Android phone with the performance monitor (JS and UI fps); the simulator on a laptop hides this.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="setTimeout(fn, 0) is not a thread">
                It moves work later on the same thread. When it runs, it blocks just as much (quiz 1).
              </Trap>
              <Trap title="A UI that looks fine but doesn’t answer">
                The UI thread keeps scrolling and highlighting while JS is busy, so the app looks alive. The button
                highlight shows, then nothing happens until the JS thread catches up.
              </Trap>
              <Trap title="What the console shows">
                There is no phone, no UI thread and no frame timing under Jest. Part 1 is a model: one loop tick stands
                for one frame, and the numbers show order, not milliseconds. Part 2 is real: a timer really waits for 30
                ms of synchronous work. The same one-task-at-a-time rule is in{' '}
                <LessonLink course="js" slug="event-loop">
                  the event loop
                </LessonLink>
                .
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.jsx"
                question="Would you approve this pull request? It moves a 30 ms parse into setTimeout so that it “no longer blocks taps”. A tap arrives while the parse is waiting. In what order do they run?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. The parse was queued first, so it runs first and holds the thread for 30 ms; the tap waits behind it exactly as before. setTimeout changed when the parse starts, not whether it blocks."
              />
              <Quiz
                filename="predict.jsx"
                question="The same model as the lesson: 12 frames, the JS thread busy from frame 2 to 9. How many frames move with each driver?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The JS-driven animation moves only on the 4 frames where JS is free. The native one was handed to the UI thread and moves on all 12."
              />
              <Quiz
                filename="predict.jsx"
                question="The work is split into three 10 ms chunks, each scheduling the next with setTimeout. A tap is queued right after the first chunk is. In what order do they run?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="Chunk 1, then the tap, then chunks 2 and 3. Each chunk gives the thread back, and the tap was queued before chunk 2, so it no longer waits for all the work: it waits for one chunk at most."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
