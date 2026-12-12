import { LessonPlayer } from '../../../components/LessonPlayer'
import {
  Article,
  Code,
  KeyItem,
  KeyList,
  Rules,
  Section,
  Term,
  Trap,
  Traps,
  LessonLink,
} from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function LongTasksLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="long-tasks.html"
        steps={steps}
        outputTitle="browser"
        legend={[
          { swatch: 'bg-stack', label: 'running now' },
          { swatch: 'bg-webapi', label: 'long task / time the click waits' },
          { swatch: 'bg-macro', label: 'short task (under 50 ms)' },
          { swatch: 'bg-micro', label: 'the click, handled' },
          { swatch: 'bg-neutral', label: 'the click, queued' },
          {
            swatch: 'border-2 border-webapi bg-transparent',
            label: 'stuck behind a long task',
          },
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
              The main thread runs one <Term>task</Term> at a time: a script, a timer callback, an event handler. Input,
              other callbacks and rendering wait until the current task returns. A <Term>long task</Term> is any task
              over 50 ms, the point where a user starts to feel the delay. The browser reports each one to a{' '}
              <Code>PerformanceObserver</Code>, and the performance panel marks them with a red corner.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="What blocks">
                synchronous work of any kind: a loop, <Code>JSON.parse</Code> of a big string, sorting, layout forced by
                reading sizes. Wrapping it in a promise or an <Code>async</Code> function changes nothing.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="What yields">
                ending the task: <Code>await</Code> on a timer (<Code>setTimeout</Code>), on{' '}
                <Code>scheduler.yield()</Code> where it exists, or on real I/O. Awaiting an already resolved promise
                runs a microtask in the same task and does not yield.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="What to do">
                split the work into pieces of a few ms and yield between them, do less of it, or move it off the main
                thread to a worker (see{' '}
                <LessonLink course="web" slug="web-workers">
                  Web workers
                </LessonLink>
                ).
              </KeyItem>
            </KeyList>
            <p>
              Where a task sits between frames is covered in the CSS course’s{' '}
              <LessonLink course="css" slug="frame-lifecycle">
                frame lifecycle
              </LessonLink>{' '}
              lesson, and how the queue of tasks is picked in the{' '}
              <LessonLink course="js" slug="event-loop">
                event loop
              </LessonLink>{' '}
              lesson.
            </p>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'A long task is one task over 50 ms. Its entry covers the whole task, not just the part over 50 ms.',
                'Nothing interrupts a running task: a click that arrives during it waits until it returns.',
                'Splitting work only helps if each piece ends the task: await a timer or scheduler.yield(), not Promise.resolve().',
                'Splitting makes the total a little longer. It is about how long others wait, not how fast you finish.',
                'In a performance profile, open a long task to see which function inside it took the time.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="async does not mean off the main thread">
                An <Code>async</Code> function and a <Code>new Promise</Code> executor both run synchronously until the
                first real wait. All JavaScript on the page shares one thread unless you use a worker.
              </Trap>
              <Trap title="The entry does not name the slow function">
                A longtask entry gives a start time and duration and, at most, the frame or container it ran in. To find
                the function, record a profile (see the CPU profiles lesson) or use the newer{' '}
                <Code>long-animation-frame</Code> entries, which list the scripts involved.
              </Trap>
              <Trap title="Long tasks during page load">
                Long tasks while the page loads delay its first interaction, even when nobody has clicked yet. Defer
                work that isn’t needed for the first screen.
              </Trap>
              <Trap title="What the console shows">
                The sample runs in headless Edge, served over http://localhost. Durations are bucketed to the nearest
                100 ms, or “under 50 ms”, so the output is the same on every run. <Code>done()</Code> is defined by the
                checker and only ends the run.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.html"
                question="Two 40 ms calls in one timer, then two 40 ms calls in two separate timers. How many long tasks?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="The first timer runs both calls in one task: 80 ms, which is a long task. The other two timers are separate tasks of 40 ms each, both under the 50 ms limit. What counts is the task, not the function."
              />
              <Quiz
                filename="predict.html"
                question="Would you approve processAll? Its author says returning a promise keeps the page responsive."
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="No. A promise executor runs synchronously, so all 300 ms of work happens inside the same task, before the click can run. It's one long task. Split the loop and await a timer (or scheduler.yield()) between pieces, or move it to a worker."
              />
              <Quiz
                filename="predict.html"
                question="Ten 30 ms pieces, yielding with Promise.resolve() and then with a 0 ms timer. How many long tasks each?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="Awaiting a resolved promise continues in a microtask, which runs before the task ends: all ten pieces become one 300 ms task. A timer ends the task and starts the next piece in a new one, so no task reaches 50 ms."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
