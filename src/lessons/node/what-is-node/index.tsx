import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function WhatIsNodeLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="what-is-node.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'main thread, running' },
          { swatch: 'bg-webapi', label: 'libuv thread / OS' },
          { swatch: 'bg-macro', label: 'current loop phase' },
          { swatch: 'bg-micro', label: 'completed request' },
          { swatch: 'bg-muted', label: 'idle' },
        ]}
        az={{ steps: az.steps, legend: az.legend }}
        renderScene={(step, i) => <Scene step={step} stepIndex={i} />}
      />

      {lang === 'az' ? (
        <az.ArticleAz />
      ) : (
        <Article>
          <Section title="The mental model">
            <p>
              Node is not a language and not one program. It is <Term>V8</Term> (Chrome's JavaScript engine),{' '}
              <Term>libuv</Term> (a C library for the event loop and asynchronous I/O), and a layer of{' '}
              <Term>C++ bindings</Term> that lets JavaScript call into both. Your code only ever runs on one thread.
              Everything slow is handed to libuv, and the answer comes back as a callback that waits its turn.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="V8 and the main thread">
                runs your JavaScript and Node's own JavaScript in <Code>lib/</Code>. One call stack, one thing at a
                time.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="C++ bindings">
                functions such as <Code>binding.open</Code> that V8 exposes to JavaScript. They turn a JS call into a
                libuv request, then return.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="libuv threadpool and the OS">
                four threads (by default) that make the blocking calls for file system work, <Code>dns.lookup</Code>,
                crypto and zlib. Network sockets skip the pool: the OS reports them to the loop directly.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="The event loop">
                libuv's loop. It walks its phases, and in the poll phase it collects finished requests and calls
                their callbacks on the main thread.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'An async Node API returns as soon as the request is handed to libuv. The work happens elsewhere.',
                'File system calls block a pool thread, never the main thread. Socket I/O does not use the pool at all.',
                'A finished request waits for the loop. Its callback runs only after the current JavaScript, including the rest of your module, has finished.',
                'Callbacks always run on the main thread, one at a time. There is no locking because there is no sharing.',
                'Node exits when the loop has nothing left: no pending requests, timers or open handles.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Node is not single-threaded">
                Your JavaScript is. Underneath, the threadpool, V8's garbage collector and compiler threads all run in
                parallel. Only the main thread touches your objects.
              </Trap>
              <Trap title="A small readFile is one trip">
                On Node 26, <Code>fs.readFile</Code> of a small regular file does open, fstat, read and close as one job on
                the pool and comes back through the poll phase once; Node 20 sent four separate requests. Bigger files are
                read in chunks, one trip per chunk. For big files, <Code>fs.createReadStream</Code> reads in chunks instead of
                holding the whole file.
              </Trap>
              <Trap title="A busy main thread delays every callback">
                The pool can finish your read in a millisecond, but if JavaScript is in a long loop the completion just
                sits there. Nothing can interrupt running JavaScript.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="readFile, setImmediate, nextTick: what order?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="sync runs first, then the nextTick queue as soon as the script finishes. readFile's callback comes back from the thread pool: on Node 26 this small read is done before the loop leaves its first poll phase, so read prints before setImmediate's check phase (twenty runs out of twenty). That depends on the pool and the disk, so code must not rely on it."
              />
              <Quiz
                question="The main thread is busy for 200 ms. What prints?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The pool thread finishes the read long before 200 ms, but the callback can only run when the main thread is free. The busy loop ends, the script ends, then the loop delivers the result."
              />
              <Quiz
                question="The read happened on a pool thread. Where does the callback run?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="threadId 0 is the main thread. libuv's pool threads are invisible to JavaScript: they make the system call and hand the result back, and your callback always runs on the main thread."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
