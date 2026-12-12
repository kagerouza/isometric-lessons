import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function WorkerThreadsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="worker-threads.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'main thread running' },
          { swatch: 'bg-webapi', label: 'worker thread running' },
          { swatch: 'bg-macro', label: 'message or timer waiting' },
          { swatch: 'bg-micro', label: 'just delivered' },
          { swatch: 'bg-neutral', label: 'idle / stored' },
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
              A <Term>worker thread</Term> is a second JavaScript runtime inside the same process: a real OS thread
              with its own V8 isolate, its own heap, its own globals and its own event loop. The two sides share no
              objects. They talk through a <Term>message port</Term>, and every message is either copied with the
              structured clone algorithm or, for buffers you list in <Code>transferList</Code>, moved.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="Main thread">
                your normal program. It stays free to run timers and I/O callbacks while a worker computes.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Worker thread">
                starts from a file or, with <Code>{'{ eval: true }'}</Code>, from a string. Inside it,{' '}
                <Code>parentPort</Code> is the other end of the channel.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Message port">
                <Code>postMessage</Code> on one side becomes a <Code>'message'</Code> event on the other side’s loop.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                <>
                  <Code>new Worker(file)</Code> or <Code>new Worker(code, {'{ eval: true }'})</Code> starts the thread.
                  To reuse one file for both sides, re-enter <Code>__filename</Code> and branch on{' '}
                  <Code>isMainThread</Code>.
                </>,
                'postMessage clones the value at the moment you call it. Later changes on either side are invisible to the other.',
                'The clone keeps data (objects, arrays, Map, Set, Date, typed arrays, errors) but drops prototypes and class identity, and throws DataCloneError on functions.',
                <>
                  An <Code>ArrayBuffer</Code> in <Code>transferList</Code> is moved, not copied: the receiver gets the
                  bytes, the sender’s buffer becomes detached with <Code>byteLength</Code> 0.
                </>,
                'CPU work in a worker runs on another core. The main loop keeps serving timers and requests; that is the whole point.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Workers are not free">
                Each one boots a new isolate: a few milliseconds and several megabytes. Start a small fixed pool at
                launch and send it jobs, instead of one worker per request. For I/O, workers do not help: the event loop
                already handles that.
              </Trap>
              <Trap title="An open port keeps the process alive">
                While the worker listens on <Code>parentPort</Code>, neither side can exit. This sample hangs forever
                without <Code>w.terminate()</Code>. Close the port, call <Code>terminate()</Code>, or{' '}
                <Code>unref()</Code> the worker.
              </Trap>
              <Trap title="Copying big data is slow">
                Cloning a large object costs time on both threads. Transfer an <Code>ArrayBuffer</Code> instead, or use
                a <Code>SharedArrayBuffer</Code> to share memory; the JavaScript course’s Workers and Atomics lesson
                covers the races that sharing brings.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="A class instance through a port: what arrives?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="Structured clone copies own data properties, not the prototype. The receiver gets a plain object with x and y, so instanceof Point is false. The same happens between threads."
              />
              <Quiz
                question="A message with a method: what prints?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Functions cannot be cloned. postMessage throws synchronously, before anything is sent, so 'sent' never prints and the catch logs DataCloneError."
              />
              <Quiz
                question="Transferring a typed array’s buffer: what are the two lengths?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="The buffer is in the transfer list, so it moves to the message at once and the sender’s view is left with length 0. Delivery is asynchronous, so 'sent' prints first; the receiver then sees all 4 bytes."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
