import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function FreezingMainLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="freezing-main.js"
        steps={steps}
        outputTitle="electron"
        legend={[
          { swatch: 'bg-stack', label: 'running now' },
          { swatch: 'bg-macro', label: 'waiting' },
          { swatch: 'bg-micro', label: 'answered in time' },
          { swatch: 'bg-webapi', label: 'stuck or answered late' },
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
              The main process has <Term>one thread and one event loop for the whole app</Term>. Every window’s IPC
              calls, every menu click, every resize and focus change goes through it. Synchronous work in main, however
              short it looks in a test, makes every window wait. Each window’s page has its own thread, so a busy page
              freezes only itself; a busy main freezes everything.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="Blocks main">
                loops over big data, <Code>JSON.parse</Code> of large files, <Code>fs.readFileSync</Code>, sync crypto,
                image work, and an <Code>async</Code> handler that does any of these between its awaits.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="utilityProcess">
                <Code>utilityProcess.fork(file)</Code> starts a separate Node process that talks to main over{' '}
                <Code>parentPort</Code> messages. It can crash without taking main down.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="sendSync">
                <Code>ipcRenderer.sendSync</Code> blocks the page until main answers. If main is busy, the page is
                frozen too. Use <Code>invoke</Code>.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Keep main to coordination: windows, menus, routing messages. Move heavy work to a utility process.',
                'Use async APIs in main (fs.promises, streams), and remember async only helps between awaits.',
                'Never use sendSync or remote-style synchronous calls from the page.',
                'Handle a utility process exiting: report the failure to the window and decide whether to restart it.',
                'When the app feels janky, profile main first: one slow handler explains freezes in every window.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="async is not a thread">
                Marking a handler <Code>async</Code> changes what it returns, not where it runs. A synchronous loop
                inside it still blocks main (quiz 1).
              </Trap>
              <Trap title="Timers can’t interrupt">
                A <Code>setInterval</Code> in main doesn’t fire during busy work and doesn’t catch up afterwards (quiz 3).
                Heartbeats, autosave and update checks in main all stall.
              </Trap>
              <Trap title="Worker threads in main">
                Node’s{' '}
                <LessonLink course="node" slug="worker-threads">
                  worker threads
                </LessonLink>{' '}
                also work in main, but a crash in native code there can still take main down. A utility process is
                isolated by the operating system.
              </Trap>
              <Trap title="What the console shows">
                The sample is a real Electron 39 app with two hidden windows. The 300 ms of work is a busy loop, and a’s
                click is simulated with <Code>executeJavaScript</Code>. The lines show order only; no timing is printed.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this pull request? The import handler is async now, so it no longer blocks the app. In what order does main print?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. The handler never awaits anything, so the parsing runs straight through on main’s thread and b’s ping waits until it is done. Move the parsing to a utility process, or stream the file."
              />
              <Quiz
                filename="predict.js"
                question="A utility process fails while parsing and exits with code 1. What is printed?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The worker’s exit is just an event in main, with the exit code. Main keeps running and can tell the window, retry or start a new worker."
              />
              <Quiz
                filename="predict.js"
                question="Main starts a 50 ms interval, then does 300 ms of work. How many ticks have run right after the work, and a moment later?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="No tick can run while main is busy, and missed ticks are not made up: the interval fires once afterwards, not six times. Everything scheduled in main slips by the length of the work."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
