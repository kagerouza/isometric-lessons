import { LessonPlayer } from '../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../components/Prose'
import { Quiz } from '../../components/Quiz'
import { useLang } from '../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function AsyncIteratorsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="async-iterators.js"
        steps={steps}
        legend={[
          { swatch: 'bg-stack', label: 'running' },
          { swatch: 'bg-micro', label: 'generator' },
          { swatch: 'bg-macro', label: 'settled promise' },
          { swatch: 'bg-webapi', label: 'timer' },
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
            A plain iterator answers <Code>next()</Code> with <Code>{'{ value, done }'}</Code> straight away. An{' '}
            <Term>async iterator</Term> answers with a <em>promise</em> of that object, so the producer can take as long
            as it needs. <Code>for await...of</Code> is the consumer side: call <Code>next()</Code>, await the promise,
            run the body, repeat. The loop is a pull: the source does no work until it is asked.
          </p>
          <KeyList>
            <KeyItem swatch="bg-micro" name="Async generator">
              <Code>async function*</Code> can both <Code>await</Code> and <Code>yield</Code>. Calling it returns an
              object with <Code>next</Code>, <Code>return</Code>, <Code>throw</Code> and{' '}
              <Code>[Symbol.asyncIterator]</Code>.
            </KeyItem>
            <KeyItem swatch="bg-macro" name="The promise from next()">
              pending while the generator works, then fulfilled with <Code>{'{ value, done }'}</Code>. Calls made
              before it settles are queued and answered in order.
            </KeyItem>
            <KeyItem swatch="bg-stack" name="for await">
              resumes in a microtask each time a promise fulfils. On <Code>break</Code>, <Code>return</Code> or a throw
              it calls the iterator's <Code>return()</Code> and waits for it.
            </KeyItem>
          </KeyList>
        </Section>

        <Section title="The rules">
          <Rules
            items={[
              <>
                An object is async iterable if it has a <Code>[Symbol.asyncIterator]()</Code> method returning an object
                whose <Code>next()</Code> returns a promise of <Code>{'{ value, done }'}</Code>.
              </>,
              <>
                <Code>for await</Code> also accepts ordinary iterables. It awaits each value in order, so an array of
                promises is read in array order, not in the order they settle.
              </>,
              'An async generator runs only between a next() call and its next yield. There is no read-ahead and no buffering.',
              'Leaving the loop early calls return(), which resumes the generator at its yield as a return: finally blocks run, and the loop waits for them.',
              <>
                A rejected <Code>next()</Code> promise (an error thrown in the generator) is thrown inside the loop, where{' '}
                <Code>try/catch</Code> around the <Code>for await</Code> catches it.
              </>,
            ]}
          />
        </Section>

        <Section title="Traps worth knowing">
          <Traps>
            <Trap title="Slow bodies slow the source">
              Because the loop pulls, an <Code>await</Code> inside the body delays the next <Code>next()</Code>. If you
              want the producer to run ahead, buffer explicitly or start the work before the loop.
            </Trap>
            <Trap title="for await over an array of promises">
              The promises were created before the loop, so they already run in parallel. The loop only controls the
              order they are read in. If a later item rejects while the loop is still waiting on an earlier one, that
              rejection has no handler yet: Node 20 exits with an unhandled rejection, even with a{' '}
              <Code>try/catch</Code> around the loop.
            </Trap>
            <Trap title="return() cannot interrupt an await">
              If the generator is paused on an <Code>await</Code> (not a <Code>yield</Code>), a call to{' '}
              <Code>return()</Code> is queued until it reaches the next yield. Long waits inside the generator need a
              signal to be cancellable.
            </Trap>
          </Traps>
        </Section>

        <Section title="Check yourself">
          <div className="space-y-8">
            <Quiz
              question="for await over an array of promises: what order?"
              code={quizzes[0].code}
              answer={quizzes[0].answer}
              explanation="An array is a sync iterable, so for await awaits each element in turn. 'fast' settled first but waits its turn; 'plain' is not a promise and is just used as is."
            />
            <Quiz
              question="Driving the protocol by hand: what prints?"
              code={quizzes[1].code}
              answer={quizzes[1].answer}
              explanation="next() always returns a promise. The second call is made before the first settles; the generator queues it and answers it after the first, by which time the body has finished."
            />
            <Quiz
              question="Who runs ahead, producer or consumer?"
              code={quizzes[2].code}
              answer={quizzes[2].answer}
              explanation="Neither. The generator is paused at each yield until the loop body finishes and calls next() again, so making and using strictly alternate."
            />
          </div>
        </Section>
      </Article>
      )}
    </>
  )
}
