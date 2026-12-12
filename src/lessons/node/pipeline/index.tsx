import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function PipelineLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="pipeline.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-macro', label: 'waiting / stream open' },
          { swatch: 'bg-stack', label: 'in transform() now' },
          { swatch: 'bg-micro', label: 'written' },
          { swatch: 'bg-neutral', label: 'destroyed' },
          { swatch: 'border-2 border-webapi bg-transparent', label: 'error' },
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
              A <Term>Transform</Term> is a stream with two sides: chunks written in go through your{' '}
              <Code>transform()</Code> function and come out the readable side. Chained between a source and a sink, it
              is one stage of an assembly line. The question is what happens when one stage breaks.{' '}
              <Code>pipe()</Code> only connects two streams and handles backpressure between them; it does not own
              their lifetime. <Code>pipeline()</Code> owns the whole line: an error anywhere destroys every stream and
              lands in one callback.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="Source and sink">
                a Readable feeding chunks, a Writable consuming them. Each holds resources: a file, a socket, a buffer.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="transform(chunk, enc, done)">
                runs once per chunk. <Code>done(null, out)</Code> pushes a result, <Code>done(err)</Code> fails the
                stream.
              </KeyItem>
              <KeyItem swatch="bg-neutral" name="Destroyed">
                closed for good: buffers dropped, handles released, <Code>'close'</Code> emitted.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                <>
                  <Code>a.pipe(b)</Code> returns <Code>b</Code>. Errors are not forwarded along the chain: each stream
                  needs its own <Code>'error'</Code> listener, or the process crashes.
                </>,
                <>
                  When the destination of <Code>pipe()</Code> errors, the source is only unpiped and left paused. It is
                  never destroyed.
                </>,
                <>
                  <Code>pipeline(...streams, cb)</Code> destroys every stream when any of them errors, then calls{' '}
                  <Code>cb(err)</Code> once. On success, <Code>cb()</Code> runs after the last stream finishes.
                </>,
                <>
                  <Code>require('node:stream/promises').pipeline</Code> returns a promise instead: <Code>await</Code> it
                  inside <Code>try</Code>/<Code>catch</Code>. It also accepts async generator functions as transforms.
                </>,
                'Both pipe() and pipeline() pause the source when the next stage reports backpressure.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="A listener on the last stream is not enough">
                <Code>src.pipe(t).pipe(out).on('error', …)</Code> listens on <Code>out</Code> only. An error in{' '}
                <Code>src</Code> or <Code>t</Code> is unhandled and takes the process down.
              </Trap>
              <Trap title="The leak is silent">
                After a broken <Code>pipe()</Code> chain, the source keeps its file descriptor or socket and the sink
                never sees <Code>end</Code>. No warning is printed; the handle just stays open until the process exits.
              </Trap>
              <Trap title="Don't call done twice">
                In <Code>transform()</Code>, call <Code>done</Code> exactly once per chunk: <Code>return done(err)</Code>{' '}
                or use <Code>else</Code>. A second call errors with ERR_MULTIPLE_CALLBACK.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="No error listener anywhere. What happens?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="pipe() wires the streams synchronously and returns, so 'wired' prints first. On a later tick the Transform fails, emits 'error', and with no listener on it, Node throws and the process exits with code 1."
              />
              <Quiz
                question="The promises version with an async generator: what is logged?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="1 becomes '10' and reaches the sink. On 2 the generator throws, pipeline destroys the source and the sink, and the awaited promise rejects. 'finished' never runs; catch gets the error."
              />
              <Quiz
                question="With pipe(), the source fails. Is the destination cleaned up?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="pipe() does not forward errors or destruction. Nothing tells dest the source is gone: it is neither ended nor destroyed. pipeline(src, dest, cb) would have destroyed it."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
