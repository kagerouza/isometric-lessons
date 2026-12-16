import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function SchedulerAndNextTickLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="scheduler-and-nexttick.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'running or rendering now' },
          { swatch: 'bg-macro', label: 'a ref or a queued job at rest' },
          { swatch: 'bg-micro', label: 'rendered, the DOM up to date' },
          { swatch: 'bg-webapi', label: 'the DOM behind the data, a render paid again' },
          { swatch: 'bg-neutral', label: 'skipped, not rendered' },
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
              A component’s render is an effect, but it doesn’t rerun inside your write. A write triggers it, and the
              trigger puts an update <Term>job</Term> into the <Term>scheduler</Term>’s queue, once. The queue flushes in
              a microtask after your code finishes: watchers with <Code>flush: 'pre'</Code>, then component updates
              (parents first), then <Code>'post'</Code> callbacks. <Code>nextTick()</Code> is a promise for the end of
              that flush. React batches setState calls the same way; Vue batches every reactive write.
            </p>
            <KeyList>
              <KeyItem swatch="bg-micro" name="One job per component">
                a component already in the queue isn’t queued again, so ten writes cost one render with the last value.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="The DOM is late">
                between the write and the flush, the page shows the old state. Code that reads the DOM has to wait.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Sorted by id">
                jobs run in component-creation order, so a parent always updates before its children, and a child
                already updated through its parent’s props doesn’t render again.
              </KeyItem>
              <KeyItem swatch="bg-neutral" name="Only what changed">
                a child whose props and own data didn’t change isn’t rendered at all.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Make all the changes for one user action in one go; don’t await between them unless you need the DOM in between.',
                'After a change, await nextTick() before measuring, focusing or scrolling to the new DOM.',
                'Prefer a watcher with flush: post or onUpdated to nextTick when the code belongs to a component.',
                'Don’t use setTimeout(0) as a “wait for render”: it works by accident and runs later than it needs to.',
                'In tests, await nextTick() (or the helper your test library gives) after every interaction before asserting.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Reading the DOM right after a write">
                <Code>list.push(x)</Code> and then <Code>querySelectorAll('li')</Code> counts the old items. Focus, scroll
                and measuring code finds the element missing or in its old place.
              </Trap>
              <Trap title="Microtasks queued before the write">
                The flush is a microtask too. A <Code>.then()</Code> queued before your write runs before the flush and
                sees the old DOM; one queued after it sees the new one. Use <Code>nextTick</Code> instead of guessing.
              </Trap>
              <Trap title="Awaiting in a loop">
                <Code>await</Code> inside a loop of writes lets the queue flush each time: n writes, n renders. Collect
                the changes, then write them once.
              </Trap>
              <Trap title="What the console shows">
                The sample runs with real Vue 3.5 in Node. The components use render functions so that each render prints
                one line; <Code>html()</Code> is the checker’s helper that returns the page’s HTML. Quizzes leave out the{' '}
                <Code>import</Code> line.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this scroll-to-newest change? Which message does it scroll to?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. push only queues the list’s render; the DOM still has one item, so it scrolls to hi, not hello. Make send async and await nextTick() before querying the list."
              />
              <Quiz
                filename="predict.js"
                question="Two promise callbacks, one before the write and one after it, then nextTick. What prints?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="A was queued before the write, so it runs before the flush: 0. The write queues the flush as a microtask ahead of B, so B already sees 1. After nextTick the page shows 1."
              />
              <Quiz
                filename="predict.js"
                question="A watcher updates double when n changes. How many times does the component update?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="Once. The watcher’s default flush is pre: it runs in the same flush, before the component’s job, so double is already 10 when the render happens."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
