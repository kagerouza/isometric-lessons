import { LessonPlayer } from '../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../components/Prose'
import { Quiz } from '../../components/Quiz'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function EventLoopLesson() {
  return (
    <>
      <LessonPlayer
        code={code}
        filename="event-loop.js"
        steps={steps}
        legend={[
          { swatch: 'bg-stack', label: 'stack frame' },
          { swatch: 'bg-webapi', label: 'host API' },
          { swatch: 'bg-micro', label: 'microtask' },
          { swatch: 'bg-macro', label: 'macrotask' },
        ]}
        renderScene={(step, i) => <Scene step={step} stepIndex={i} />}
      />

      <Article>
        <Section title="The mental model">
          <p>
            JavaScript runs on one thread with one call stack. It never interrupts a function halfway to run another.
            Anything asynchronous (timers, network, promise callbacks) is a callback waiting in a queue until the stack
            is empty again. The <Term>event loop</Term> decides which queue is served next.
          </p>
          <KeyList>
            <KeyItem swatch="bg-stack" name="Call stack">
              the functions running right now. Only the top frame executes.
            </KeyItem>
            <KeyItem swatch="bg-webapi" name="Web APIs">
              timers, fetch, DOM events. The host does this work outside the engine and queues a callback when it's done.
            </KeyItem>
            <KeyItem swatch="bg-micro" name="Microtask queue">
              promise reactions (<Code>.then</Code>, <Code>await</Code> continuations), <Code>queueMicrotask</Code>,{' '}
              <Code>MutationObserver</Code>.
            </KeyItem>
            <KeyItem swatch="bg-macro" name="Macrotask queue">
              <Code>setTimeout</Code>, <Code>setInterval</Code>, I/O, UI events, <Code>MessageChannel</Code>.
            </KeyItem>
          </KeyList>
        </Section>

        <Section title="The rules, in order">
          <Rules
            items={[
              'Run the current task (the script itself is the first) until the stack is empty.',
              'Drain the microtask queue completely. Microtasks queued during this step run in the same drain.',
              'Let the browser render if a frame is due (requestAnimationFrame callbacks run here).',
              'Take exactly one macrotask from the queue, and go back to rule 1.',
            ]}
          />
        </Section>

        <Section title="Traps worth knowing">
          <Traps>
            <Trap title={<>setTimeout(fn, 0) is not "now"</>}>
              It is "after the current task, after every microtask, and after any render". Browsers also clamp nested
              timers to at least 4 ms.
            </Trap>
            <Trap title="Microtasks can starve the page">
              A promise chain that keeps queueing promises never lets the loop reach rendering or input. The tab freezes
              even though no single function runs for long.
            </Trap>
            <Trap title="await always yields">
              Even <Code>await</Code> on a plain value pauses the function and resumes it in a microtask. Code after the
              call site runs first, as E, G, then F showed above.
            </Trap>
          </Traps>
        </Section>

        <Section title="Check yourself">
          <div className="space-y-8">
          <Quiz
            question="What does this print?"
            code={`setTimeout(() => console.log(1), 0);

Promise.resolve().then(() => {
  console.log(2);
  setTimeout(() => console.log(3), 0);
  Promise.resolve().then(() => console.log(4));
});

console.log(5);`}
            answer="5 · 2 · 4 · 1 · 3"
            explanation="5 is synchronous. The drain runs 2, which queues 4 as a microtask (run in the same drain) and 3 as a macrotask behind 1. Then the macrotasks run in order: 1, 3."
          />
          <Quiz
            question="await inside a call chain: what order?"
            code={`async function a() {
  console.log(1);
  await b();
  console.log(2);
}
async function b() { console.log(3); }

a();
console.log(4);`}
            answer="1 · 3 · 4 · 2"
            explanation="a runs synchronously and calls b, which also runs synchronously and logs 3. Only the code after await is deferred, so 4 prints before 2."
          />
          <Quiz
            question="Microtasks between macrotasks: what order?"
            code={`setTimeout(() => console.log('t1'), 0);
setTimeout(() => {
  console.log('t2');
  Promise.resolve().then(() => console.log('p'));
}, 0);
setTimeout(() => console.log('t3'), 0);`}
            answer="t1 · t2 · p · t3"
            explanation="After each macrotask the loop drains microtasks before taking the next one. p was queued by t2, so it runs before t3."
          />
          </div>
        </Section>
      </Article>
    </>
  )
}
