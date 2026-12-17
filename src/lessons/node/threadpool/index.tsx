import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function ThreadpoolLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="threadpool.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'running on main' },
          { swatch: 'bg-macro', label: 'waiting' },
          { swatch: 'bg-webapi', label: 'pool thread working' },
          { swatch: 'bg-micro', label: 'done, callback pending' },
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
              Your JavaScript runs on one thread, but Node is not single-threaded. libuv keeps a small{' '}
              <Term>threadpool</Term> (four threads unless you say otherwise) for work the operating system can't do
              asynchronously, or that is pure CPU. An async call such as <Code>crypto.pbkdf2</Code> becomes a work
              request; a free pool thread runs it; the callback comes back to the main thread through the event loop.
              When all four threads are busy, the next request waits in a queue.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="Main thread">
                runs every line of your JavaScript and every callback, one at a time.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Work queue">
                requests that have no thread yet. They are taken first in, first out.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Pool threads">
                four by default, set by <Code>UV_THREADPOOL_SIZE</Code> (up to 1024). They never run JavaScript.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Completed">
                finished work waiting for the loop to run its callback on the main thread.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                <>
                  The pool runs: most <Code>fs</Code> calls, <Code>dns.lookup</Code>, the async <Code>crypto</Code>{' '}
                  functions (<Code>pbkdf2</Code>, <Code>scrypt</Code>, <Code>randomBytes</Code>…) and async{' '}
                  <Code>zlib</Code>.
                </>,
                <>
                  Network sockets (TCP, HTTP, pipes) and <Code>dns.resolve*</Code> skip the pool. libuv registers them
                  with the OS (epoll on Linux, kqueue on macOS, IOCP on Windows) and the loop is told when they are
                  ready.
                </>,
                'With N threads, the N+1th request waits for whichever thread finishes first. Five equal jobs on four threads take about two job-lengths.',
                'Timers and socket callbacks keep running while the pool is busy: the pool can be saturated while the main thread sits idle.',
                'Callbacks always come back to the main thread. Their order follows which thread finished first, so it can change between runs.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="fs and crypto queue behind each other">
                They share the same four threads. A burst of password hashing makes a plain <Code>fs.readFile</Code>{' '}
                wait for a free thread, as the second quiz shows. Slow <Code>dns.lookup</Code> calls (it is what{' '}
                <Code>http.get</Code> uses for host names) can do the same to your file reads.
              </Trap>
              <Trap title="Set UV_THREADPOOL_SIZE before Node starts">
                Put it in the environment that launches the process (<Code>UV_THREADPOOL_SIZE=8 node app.js</Code>).
                Assigning <Code>process.env.UV_THREADPOOL_SIZE</Code> inside the script only works if it runs before
                anything uses the pool: on Node 26 the first line works, on Node 20 on Windows it had no effect at all. More threads only help up to your core count for CPU
                work.
              </Trap>
              <Trap title="The Sync versions skip the pool entirely">
                <Code>pbkdf2Sync</Code>, <Code>readFileSync</Code> and friends run on the main thread and block
                everything, timers included. Timings in this lesson are rounded to stable values (~200 ms); yours
                depend on the CPU.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="Two threads, four hashes: when does each finish?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="With UV_THREADPOOL_SIZE=2, a and b take both threads and c and d wait in the queue. They start only when a and b finish, so they arrive about one job-length later. Inside each pair the order varies."
              />
              <Quiz
                question="Four hashes, then a tiny file read: when does readFile print?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="readFile is done on the pool too (open, stat, read, close). All four threads are hashing, so its steps wait until one frees up at about 400 ms; then it finishes in a few ms, among the hash lines."
              />
              <Quiz
                question="An async hash, a sync hash and a 0 ms timer: what order?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="pbkdf2Sync blocks the main thread while the async hash runs on the pool at the same time. When the sync one returns, 'sync hash' prints; then the loop starts with the timers phase ('timer') and only after that runs the pool completion ('async hash')."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
