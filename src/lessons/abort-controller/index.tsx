import { LessonPlayer } from '../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../components/Prose'
import { Quiz } from '../../components/Quiz'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function AbortControllerLesson() {
  return (
    <>
      <LessonPlayer
        code={code}
        filename="abort-controller.js"
        steps={steps}
        legend={[
          { swatch: 'bg-stack', label: 'running' },
          { swatch: 'bg-micro', label: 'listener' },
          { swatch: 'bg-macro', label: 'host timer' },
          { swatch: 'bg-webapi', label: 'aborted' },
        ]}
        renderScene={(step, i) => <Scene step={step} stepIndex={i} />}
      />

      <Article>
        <Section title="The mental model">
          <p>
            Promises cannot be cancelled from outside, and nothing in the event loop stops a callback that is already
            queued. Cancellation is a convention instead: you pass an <Term>AbortSignal</Term> into the work, and the
            work promises to stop when the signal says so. An <Term>AbortController</Term> owns that signal and is the
            only thing that can trip it.
          </p>
          <KeyList>
            <KeyItem swatch="bg-stack" name="AbortController">
              <Code>new AbortController()</Code> gives you <Code>.signal</Code> and <Code>.abort(reason?)</Code>. Keep
              the controller; hand out the signal.
            </KeyItem>
            <KeyItem swatch="bg-webapi" name="AbortSignal">
              <Code>aborted</Code> (false, then true for good), <Code>reason</Code> (a DOMException named{' '}
              <Code>AbortError</Code> unless you passed your own), <Code>throwIfAborted()</Code>, and an{' '}
              <Code>abort</Code> event.
            </KeyItem>
            <KeyItem swatch="bg-micro" name="Listeners">
              code that must react at once (clear a timer, close a socket, reject a promise) subscribes to{' '}
              <Code>abort</Code>. Code that runs in steps can just call <Code>throwIfAborted()</Code> between them.
            </KeyItem>
          </KeyList>
        </Section>

        <Section title="Signals that abort themselves">
          <p>
            <Code>AbortSignal.timeout(ms)</Code> returns a signal that aborts after <Code>ms</Code> with a{' '}
            <Code>TimeoutError</Code> reason, so you can tell a timeout from a user cancel by <Code>e.name</Code>. In
            Node its timer does not keep the process alive.
          </p>
          <p className="mt-4">
            <Code>AbortSignal.any([a, b])</Code> returns a signal that aborts as soon as any input does, with that
            input's reason. The common pairing is a user's cancel button plus a deadline:{' '}
            <Code>AbortSignal.any([controller.signal, AbortSignal.timeout(5000)])</Code>. <Code>fetch</Code> accepts
            any of these as its <Code>signal</Code> option and rejects with the signal's reason.
          </p>
        </Section>

        <Section title="The rules">
          <Rules
            items={[
              <>
                <Code>abort()</Code> is synchronous: it sets <Code>aborted</Code> and <Code>reason</Code>, then runs every{' '}
                <Code>abort</Code> listener before it returns. What those listeners do with promises still settles in
                microtasks later.
              </>,
              'A signal aborts once. Later abort() calls do nothing and the first reason stays.',
              <>
                Listeners added after the abort never fire. Check <Code>signal.aborted</Code> (or call{' '}
                <Code>throwIfAborted()</Code>) before you subscribe.
              </>,
              <>
                Reject with <Code>signal.reason</Code>, not a new error, so callers can compare <Code>e.name</Code> to{' '}
                <Code>'AbortError'</Code> or <Code>'TimeoutError'</Code> and treat cancellation as normal.
              </>,
              <>
                When the work finishes first, remove the listener (<Code>removeEventListener</Code>, or pass a{' '}
                <Code>signal</Code> of your own to <Code>addEventListener</Code>). <Code>{'{ once: true }'}</Code> only
                removes it after it fires.
              </>,
            ]}
          />
        </Section>

        <Section title="Traps worth knowing">
          <Traps>
            <Trap title="Long-lived signals collect listeners">
              One signal reused for many requests gains a listener per request. If finished requests never remove
              theirs, memory grows and Node warns about a possible listener leak.
            </Trap>
            <Trap title="Polling only sees check points">
              <Code>throwIfAborted()</Code> notices the abort only when the code reaches it. A long <Code>await</Code>{' '}
              between checks delays cancellation by that long, as work() showed: 50 ms after fakeFetch.
            </Trap>
            <Trap title="Swallowing the AbortError">
              A <Code>catch</Code> that logs every error as a failure will report each cancel as one. Check{' '}
              <Code>e.name</Code> first and return quietly for <Code>AbortError</Code>.
            </Trap>
          </Traps>
        </Section>

        <Section title="Check yourself">
          <div className="space-y-8">
            <Quiz
              question="A signal with a deadline: what prints, in order?"
              code={`const s = AbortSignal.timeout(50);
s.addEventListener('abort', () => console.log('abort:', s.reason.name));
setTimeout(() => console.log('aborted?', s.aborted), 10);
setTimeout(() => console.log('later', s.aborted), 100);`}
              answer="aborted? false · abort: TimeoutError · later true"
              explanation="The signal is untouched until 50 ms, then aborts with a reason named TimeoutError, not AbortError."
            />
            <Quiz
              question="Combining signals: what prints, in order?"
              code={`const user = new AbortController();
const s = AbortSignal.any([user.signal, AbortSignal.timeout(1000)]);
s.addEventListener('abort', () => {
  console.log('any:', s.reason.name, s.reason === user.signal.reason);
});
user.abort();
console.log('after abort()');`}
              answer="any: AbortError true · after abort()"
              explanation="The combined signal takes the reason of whichever input aborted first, the very same object. Its listener runs inside user.abort(), so it prints before the next line."
            />
            <Quiz
              question="Aborting twice, listening late: what prints?"
              code={`const ac = new AbortController();
ac.abort('first');
ac.abort('second');
ac.signal.addEventListener('abort', () => console.log('late listener'));
console.log(ac.signal.reason);
try {
  ac.signal.throwIfAborted();
} catch (e) {
  console.log('threw', e);
}`}
              answer="first · threw first"
              explanation="The second abort() is ignored, so the reason stays 'first'. The late listener never fires. throwIfAborted() throws the reason itself, whatever it is, here a plain string."
            />
          </div>
        </Section>
      </Article>
    </>
  )
}
