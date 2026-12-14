import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function InvokeVsSendLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="invoke-vs-send.js"
        steps={steps}
        outputTitle="electron"
        legend={[
          { swatch: 'bg-stack', label: 'crossing now' },
          { swatch: 'bg-macro', label: 'registered in main' },
          { swatch: 'bg-micro', label: 'answered' },
          { swatch: 'bg-webapi', label: 'refused or failed' },
          { swatch: 'bg-neutral', label: 'nothing came back' },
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
              IPC has two shapes. <Term>invoke and handle</Term> is a request with exactly one answer: the page gets a
              promise that resolves with the handler’s return value or rejects with its error. <Term>send and on</Term>{' '}
              is a one-way message, an event: any number of listeners, no answer, no error back. Messages on one
              connection arrive in the order they were sent, but nothing waits for a listener that isn’t there yet.
            </p>
            <KeyList>
              <KeyItem swatch="bg-micro" name="invoke / handle">
                one handler per channel (a second <Code>handle</Code> throws). The reply is the return value. A missing
                handler rejects the call: mistakes show up.
              </KeyItem>
              <KeyItem swatch="bg-neutral" name="send / on">
                <Code>send</Code> returns <Code>undefined</Code>. Every <Code>on</Code> listener runs. An answer needs
                its own channel (<Code>event.reply</Code>), and a message nobody listens for is dropped silently.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Main to page">
                <Code>webContents.send</Code> pushes a message to one window. The page receives it through a listener
                the preload set up; there is no invoke in that direction.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Use invoke and handle whenever the page needs a result or must know the call failed.',
                'Use send for notices nobody waits for: logs, analytics, progress pushed from main.',
                'Subscribe before you ask: register the listener, then send the message that triggers the answer.',
                'For data a page needs at startup, let the page ask for it with invoke instead of main pushing it at load.',
                'Register each handle once, at startup, and remove listeners (removeListener, once) when a window or component goes away.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Pushing too early">
                <Code>loadFile</Code> resolves when the page has loaded, not when its code has subscribed. A message sent
                then is lost if the page subscribes a little later (quiz 1). Let the page ask.
              </Trap>
              <Trap title="Handlers overlap">
                An async handler doesn’t block other messages: while it awaits, main keeps handling the next ones (quiz
                3). Two invokes that change the same data can interleave, as in{' '}
                <LessonLink course="conc" slug="check-then-act">
                  Check, then act
                </LessonLink>
                .
              </Trap>
              <Trap title="Listener leaks">
                A preload that calls <Code>ipcRenderer.on</Code> each time a component mounts adds a new listener every
                time. Return an unsubscribe function from the exposed API and call it.
              </Trap>
              <Trap title="What the console shows">
                The sample is a real Electron 39 app with one hidden window. <Code>main · </Code> lines are the main
                process, <Code>page · </Code> lines the page. Stack frames under main’s error line are left out.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this pull request? Main sends the user’s settings as soon as the page has loaded, and the page subscribes after its own startup work. What does the page print?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. The message arrived before anyone listened and was dropped, so the page keeps its default. On a slow machine or a fast one the result changes. Have the page call invoke('settings') when it is ready."
              />
              <Quiz
                filename="predict.js"
                question="Main registers two listeners for log and two handlers for get. What is printed?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="on is an event, so both listeners run. handle allows one answer per channel, so the second registration throws and the first handler answers."
              />
              <Quiz
                filename="predict.js"
                question="The page sends a, invokes a slow handler with b, then sends c without waiting. What does main print?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="Messages arrive in order: a, then b, then c. But the slow handler awaits, and main handles c while b is still running. Arrival order is kept; finishing order is not."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
