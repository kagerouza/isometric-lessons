import { LessonPlayer } from '../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../components/Prose'
import { Quiz } from '../../components/Quiz'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function PromisesInternalsLesson() {
  return (
    <>
      <LessonPlayer
        code={code}
        filename="promises-internals.js"
        steps={steps}
        legend={[
          { swatch: 'bg-[#334155]', label: 'pending' },
          { swatch: 'bg-micro', label: 'fulfilled' },
          { swatch: 'bg-webapi', label: 'rejected' },
          { swatch: 'bg-macro', label: 'reaction' },
          { swatch: 'bg-stack', label: 'running' },
        ]}
        renderScene={(step, i) => <Scene step={step} stepIndex={i} />}
      />

      <Article>
        <Section title="The mental model">
          <p>
            A promise is a small object with two slots: a <Term>state</Term> and a list of <Term>reactions</Term>. The
            state starts as pending and changes exactly once, to fulfilled (with a value) or rejected (with a reason).
            Calling <Code>.then</Code> never runs anything by itself. It adds a reaction to the list and returns a new
            promise that the reaction will settle later. The event-loop lesson showed that <Code>.then</Code> callbacks
            run as microtasks; this is where those microtasks come from.
          </p>
          <KeyList>
            <KeyItem swatch="bg-[#334155]" name="Pending">
              no value yet. Reactions pile up in the list.
            </KeyItem>
            <KeyItem swatch="bg-micro" name="Fulfilled">
              settled with a value. Every reaction in the list is queued as a microtask, and the list is cleared.
            </KeyItem>
            <KeyItem swatch="bg-webapi" name="Rejected">
              settled with a reason. Same queuing; each reaction picks its onRejected callback, or passes the reason on
              if it has none.
            </KeyItem>
            <KeyItem swatch="bg-macro" name="Reaction">
              a pair of callbacks plus the promise that <Code>.then</Code> returned. When its job runs, the callback's
              result settles that promise.
            </KeyItem>
          </KeyList>
        </Section>

        <Section title="The rules">
          <Rules
            items={[
              <>
                <Code>.then(f, r)</Code> always returns a new promise. If the source is still pending it stores a
                reaction; if the source has already settled it queues the job straight away.
              </>,
              'Settling a promise queues one microtask per reaction, in the order they were added. Settling again does nothing.',
              'When a reaction job runs: a returned value fulfils the new promise, a throw rejects it.',
              'A missing callback is a pass-through: no onFulfilled forwards the value, no onRejected forwards the reason. That is how an error skips to the next catch.',
              <>
                Returning a promise (any thenable) from a callback makes the new promise adopt it. Adoption costs two
                extra microtasks: one to call its <Code>.then</Code>, one for that reaction to fire.
              </>,
            ]}
          />
        </Section>

        <Section title="all, race and allSettled">
          <p>
            The combinators are ordinary code built on the same reactions. Each one calls <Code>.then</Code> on every
            input and returns a new promise that it settles by its own rule.
          </p>
          <KeyList>
            <KeyItem swatch="bg-micro" name="Promise.all">
              fulfils with an array of values, in input order, once every input has fulfilled. Rejects with the first
              rejection and ignores the rest.
            </KeyItem>
            <KeyItem swatch="bg-stack" name="Promise.race">
              settles the same way as whichever input settles first, fulfilled or rejected.
            </KeyItem>
            <KeyItem swatch="bg-macro" name="Promise.allSettled">
              never rejects. Waits for all of them and fulfils with{' '}
              <Code>{"{ status: 'fulfilled', value }"}</Code> or <Code>{"{ status: 'rejected', reason }"}</Code> per
              input.
            </KeyItem>
          </KeyList>
          <p className="mt-6">
            None of them cancel the losers. A slow request that <Code>Promise.race</Code> ignored is still running;
            cancelling it is the job of <Code>AbortController</Code>.
          </p>
        </Section>

        <Section title="Traps worth knowing">
          <Traps>
            <Trap title="then(f, r) is not then(f).catch(r)">
              In <Code>then(f, r)</Code>, <Code>r</Code> belongs to the same reaction as <Code>f</Code>, so it only sees
              errors from the promise before it. An error thrown inside <Code>f</Code> rejects the next promise and
              needs a handler further down.
            </Trap>
            <Trap title="Forgetting to return">
              A callback that starts async work without returning its promise fulfils the next promise with{' '}
              <Code>undefined</Code> straight away. The chain stops waiting, and errors from that work go unhandled.
            </Trap>
            <Trap title="Every link is a tick">
              Errors travel through each skipped <Code>.then</Code> one microtask at a time, and returning a promise adds
              two more. Code that relies on exact tick counts between chains is fragile.
            </Trap>
          </Traps>
        </Section>

        <Section title="Check yourself">
          <div className="space-y-8">
            <Quiz
              question="Returning a promise from .then: where does A land?"
              code={`Promise.resolve()
  .then(() => Promise.resolve('A'))
  .then(console.log);

Promise.resolve()
  .then(() => console.log(1))
  .then(() => console.log(2))
  .then(() => console.log(3))
  .then(() => console.log(4));`}
              answer="1 · 2 · 3 · A · 4"
              explanation="Adopting the returned promise takes two extra microtasks (one to call its .then, one for its reaction to fire), so A prints two ticks later than a plain value would."
            />
            <Quiz
              question="Same inputs, three combinators. What prints?"
              code={`const wait = (ms, v, fail) =>
  new Promise((res, rej) =>
    setTimeout(() => (fail ? rej(new Error(v)) : res(v)), ms));

const make = () => [wait(30, 'slow'), wait(10, 'oops', true)];

Promise.all(make()).then(console.log, (e) => console.log('all:', e.message));
Promise.race(make()).then(console.log, (e) => console.log('race:', e.message));
Promise.allSettled(make())
  .then((r) => console.log('settled:', r.map((x) => x.status)));`}
              answer="all: oops · race: oops · settled: [ 'fulfilled', 'rejected' ]"
              explanation="all rejects as soon as one input rejects (at 10 ms). race takes the first to settle, which is the rejection. allSettled waits for 'slow' at 30 ms and reports both."
            />
            <Quiz
              question="Which handlers run?"
              code={`Promise.resolve(1)
  .then(() => { throw new Error('boom'); }, (e) => console.log('A', e.message))
  .then(() => console.log('B'), (e) => console.log('C', e.message))
  .then((v) => console.log('D', v));`}
              answer="C boom · D undefined"
              explanation="The first onRejected only covers the promise before it, which fulfilled, so A never runs. The throw rejects the next promise, C handles it and returns undefined, which fulfils the last one."
            />
          </div>
        </Section>
      </Article>
    </>
  )
}
