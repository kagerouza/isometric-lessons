import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function BackpressureLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="backpressure.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'producer running' },
          { swatch: 'bg-macro', label: 'waiting in the buffer' },
          { swatch: 'bg-webapi', label: 'inside _write (disk)' },
          { swatch: 'bg-micro', label: 'drain / finished' },
          { swatch: 'border-2 border-webapi bg-transparent', label: 'buffer full' },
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
              A Writable sits between a fast producer and a slow destination. Every chunk you hand to{' '}
              <Code>write()</Code> is kept in an internal buffer until <Code>_write</Code> calls its{' '}
              <Code>done</Code> callback. <Code>writableLength</Code> is how much is waiting, the chunk being written
              included. When it reaches <Term>highWaterMark</Term>, <Code>write()</Code> returns <Code>false</Code>.
              That return value is the only brake: the stream never refuses a chunk. <Term>Backpressure</Term> is the
              producer listening to it, stopping, and resuming on <Code>'drain'</Code>.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="Producer">
                your loop or handler calling <Code>write()</Code>. Its job is to look at the return value.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Buffer">
                chunks accepted but not written yet. They live in memory; this is what grows when nobody listens.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="_write">
                the slow part: a disk, a socket, here a 10 ms timer. One chunk at a time; the next waits for{' '}
                <Code>done()</Code>.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="'drain'">
                emitted when the buffer empties after a <Code>write()</Code> returned false. Your cue to resume.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                <>
                  <Code>write()</Code> returns <Code>writableLength &lt; highWaterMark</Code>, checked after the chunk
                  is added. Equal to the limit already returns false.
                </>,
                'A false return is advice. The chunk was accepted and will be written; only the next ones are your choice.',
                <>
                  highWaterMark counts bytes (16 KiB by default in Node 20, 64 KiB from Node 22), or objects in <Code>objectMode</Code> (16 by
                  default).
                </>,
                <>
                  <Code>'drain'</Code> fires only after a <Code>write()</Code> returned false, once the buffer is empty
                  again. If you never hit the limit, it never fires.
                </>,
                <>
                  <Code>pipe()</Code> and <Code>pipeline()</Code> do this for you: they pause the source on false and
                  resume it on drain.
                </>,
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Ignoring false works, until it doesn't">
                The greedy loop gives the same output as the polite one. The difference only shows as memory: with
                a fast source and a slow destination, the buffer grows until the process runs out of heap.
              </Trap>
              <Trap title="Waiting on drain that never comes">
                <Code>await once(w, 'drain')</Code> after a write that returned true hangs forever, because drain
                only follows a false. Wait only when <Code>write()</Code> said so.
              </Trap>
              <Trap title="One listener, not one per write">
                Adding <Code>w.on('drain', …)</Code> inside the loop stacks listeners and triggers a
                MaxListenersExceededWarning. Register once, or use <Code>once</Code> each time you stop.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="highWaterMark is 5 bytes. What does each line print?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="The first chunk goes to _write but still counts, so the length is 2, then 4. The third write makes it 6, which is not below 5: false. Strings are counted in bytes, two per chunk here."
              />
              <Quiz
                question="Does 'drain' ever print?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Six bytes never reach the limit of 10, so write() never returns false and the stream never owes anyone a drain. end() waits for both writes and then finish fires."
              />
              <Quiz
                question="An async producer with events.once: what is logged?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="Each write adds 2 bytes. The second one hits 4, returns false, and the loop awaits drain. After drain the length is 0, the third write returns true, the fourth hits 4 again. The last drain empties it before done."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
