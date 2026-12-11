import { LessonPlayer } from '../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../components/Prose'
import { Quiz } from '../../components/Quiz'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function WorkersAtomicsLesson() {
  return (
    <>
      <LessonPlayer
        code={code}
        filename="race.js"
        steps={steps}
        legend={[
          { swatch: 'bg-stack', label: 'running' },
          { swatch: 'bg-macro', label: 'shared memory' },
          { swatch: 'bg-webapi', label: 'plain ++ (racy)' },
          { swatch: 'bg-micro', label: 'Atomics (safe)' },
          { swatch: 'bg-[#334155]', label: 'thread / idle' },
        ]}
        renderScene={(step) => <Scene step={step} />}
      />

      <Article>
        <Section title="The mental model">
          <p>
            A <Term>worker</Term> is a separate thread with its own JavaScript world: its own globals, heap, call stack
            and event loop. JavaScript in one thread can never see the other's variables. By default the only link
            between them is a message channel, and messages are copied.
          </p>
          <p className="mt-4">
            A <Term>SharedArrayBuffer</Term> is the one deliberate exception: a block of raw bytes that several threads
            can read and write at the same time. Once memory is shared, ordinary JavaScript operations are no longer
            safe on it, and <Term>Atomics</Term> provides the operations that are.
          </p>
          <KeyList>
            <KeyItem swatch="bg-[#334155]" name="postMessage copies">
              the value is serialised with the structured clone algorithm. The receiver gets a deep copy; later changes
              on either side are not seen by the other.
            </KeyItem>
            <KeyItem swatch="bg-stack" name="Transfer moves">
              listing an <Code>ArrayBuffer</Code> in the transfer list hands its memory over without copying. The sender's
              buffer is detached: its <Code>byteLength</Code> becomes 0.
            </KeyItem>
            <KeyItem swatch="bg-macro" name="SharedArrayBuffer shares">
              posting one sends a handle to the same memory. Both sides keep full access, which is exactly why races
              become possible.
            </KeyItem>
            <KeyItem swatch="bg-micro" name="Atomics">
              <Code>add</Code>, <Code>sub</Code>, <Code>compareExchange</Code>, <Code>load</Code>, <Code>store</Code>{' '}
              and friends run as one indivisible step, and <Code>wait</Code>/<Code>notify</Code> let a thread sleep until
              another wakes it.
            </KeyItem>
          </KeyList>
        </Section>

        <Section title="The rules">
          <Rules
            items={[
              'Each worker has its own event loop. Code inside one thread still runs to completion; parallelism is between threads.',
              'Objects you post are cloned (or transferred). Only SharedArrayBuffer memory is truly shared.',
              'On shared memory, x++, x += n and read-then-write patterns can lose updates. Use Atomics.add, Atomics.compareExchange and friends.',
              "Atomics.wait(arr, i, expected) sleeps only if arr[i] still equals expected; it returns 'ok', 'not-equal' or 'timed-out'. Atomics.notify wakes sleepers and returns how many it woke.",
              'Browsers only expose SharedArrayBuffer on cross-origin isolated pages: serve with Cross-Origin-Opener-Policy: same-origin and Cross-Origin-Embedder-Policy: require-corp (check self.crossOriginIsolated).',
            ]}
          />
        </Section>

        <Section title="Traps worth knowing">
          <Traps>
            <Trap title="The race hides in small tests">
              With 500 iterations per worker, the sample printed exactly 1000 on every test run: one worker finishes
              before the other has even started. The bug is still there; it shows up under load. At 100,000 iterations
              the threads overlap and updates go missing reliably.
            </Trap>
            <Trap title="Atomics.wait blocks the whole thread">
              It is synchronous. Browsers forbid it on the main thread (use <Code>Atomics.waitAsync</Code> there); Node
              allows it, but a blocked main thread runs no callbacks, timers or I/O until it wakes.
            </Trap>
            <Trap title="Workers are not free">
              Starting one means a new isolate, its own heap and a fresh module load, which takes milliseconds. Keep a
              pool of long-lived workers instead of spawning one per task.
            </Trap>
          </Traps>
        </Section>

        <Section title="Check yourself">
          <div className="space-y-8">
            <Quiz
              question="postMessage and a later change: what is printed?"
              code={`const { port1, port2 } = new MessageChannel();
const obj = { n: 1 };
port2.on('message', (m) => {
  console.log(m.n, m === obj);
  port2.close();
});
port1.postMessage(obj);
obj.n = 2;`}
              answer="1 false"
              explanation="postMessage clones obj immediately, when n is still 1. The receiver gets a different object, so the later obj.n = 2 is never seen and m === obj is false."
            />
            <Quiz
              question="Transfer versus share: what is printed?"
              code={`const ab = new ArrayBuffer(8);
const sab = new SharedArrayBuffer(8);
const { port1 } = new MessageChannel();
port1.postMessage({ ab, sab }, [ab]);
console.log(ab.byteLength, sab.byteLength);
port1.close();`}
              answer="0 8"
              explanation="ab is in the transfer list, so its memory moves to the receiver and the sender's buffer is detached (length 0). sab is shared, not moved: the sender keeps all 8 bytes."
            />
            <Quiz
              question="Atomics.wait checks before it sleeps. What are the three lines?"
              code={`const i32 = new Int32Array(new SharedArrayBuffer(4));
console.log(Atomics.wait(i32, 0, 1));
console.log(Atomics.wait(i32, 0, 0, 50));
console.log(Atomics.notify(i32, 0));`}
              answer="not-equal · timed-out · 0"
              explanation="i32[0] is 0, not 1, so the first wait returns at once. The second matches, sleeps, and nobody wakes it within 50 ms. notify finds no sleeping threads and returns 0."
            />
          </div>
        </Section>
      </Article>
    </>
  )
}
