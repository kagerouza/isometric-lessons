import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function ReadableStreamsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="readable-streams.js"
        outputTitle="node"
        steps={steps}
        legend={[
          { swatch: 'bg-stack', label: 'running now' },
          { swatch: 'bg-macro', label: 'waiting in the buffer' },
          { swatch: 'bg-micro', label: 'handed to your code' },
          { swatch: 'bg-neutral', label: 'idle' },
          { swatch: 'border-2 border-webapi bg-transparent', label: 'at highWaterMark' },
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
              A Readable is a <Term>buffer between two speeds</Term>. On one side the source pushes chunks in through{' '}
              <Code>_read</Code>; on the other your code takes them out. <Term>highWaterMark</Term> is the level the
              stream tries to keep ready: below it, Node asks the source for more; at or above it, Node stops asking. The
              two modes only change who takes chunks out.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="_read and push">
                the source side. Node calls <Code>_read</Code> when it wants data; you answer with{' '}
                <Code>push(chunk)</Code>, or <Code>push(null)</Code> for “no more”.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Internal buffer">
                chunks pushed but not yet read. <Code>readableLength</Code> is its size: chunks in objectMode, bytes
                otherwise.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Paused mode">
                a <Code>'readable'</Code> listener says “there is data”; you call <Code>read()</Code> to take each chunk.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Flowing mode">
                a <Code>'data'</Code> listener (or <Code>pipe</Code>, or <Code>resume()</Code>): Node calls{' '}
                <Code>read()</Code> for you and emits every chunk as soon as it can.
              </KeyItem>
              <KeyItem swatch="border-2 border-webapi bg-transparent" name="Full">
                the buffer holds highWaterMark or more. <Code>push</Code> returns false and <Code>_read</Code> isn’t
                called again until it drops below.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Nothing is read until someone asks: a new Readable with no listener never calls _read.',
                <>
                  <Code>push()</Code> returns <Code>true</Code> while the buffer is below highWaterMark and{' '}
                  <Code>false</Code> once it reaches it. The chunk is buffered either way; false means “stop for now”.
                </>,
                'Node calls _read again only while the buffer is, or is about to be, below highWaterMark. read() checks this before it removes the chunk it returns, so the buffer can briefly hold one more than the mark.',
                "A 'readable' listener wins over 'data': while one is attached, the stream stays paused and 'data' only fires for chunks you read() yourself.",
                "push(null) ends the source, but 'end' fires only after every buffered chunk has been consumed.",
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="highWaterMark is a hint, not a cap">
                <Code>push</Code> never refuses a chunk. A source that ignores <Code>false</Code> and keeps pushing grows
                the buffer without limit. Stop pushing until <Code>_read</Code> is called again.
              </Trap>
              <Trap title="A stream nobody reads never ends">
                A paused stream waits with its buffer full, so a late listener gets every chunk. But a stream nobody
                consumes never ends: no <Code>'end'</Code>, no <Code>'close'</Code>, and the file or socket stays open.
              </Trap>
              <Trap title="Async iteration is the simplest consumer">
                <Code>for await (const chunk of stream)</Code> pulls with <Code>read()</Code> under the hood, respects
                highWaterMark, and turns a stream <Code>'error'</Code> into a thrown exception.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="A listener that never reads: how many times was _read called?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="The 'readable' listener starts the stream in paused mode. Node reads ahead on its own until the buffer reaches highWaterMark (3), then stops calling _read because nobody takes chunks out."
              />
              <Quiz
                question="Does false mean the chunk was refused?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Every push is at or above highWaterMark 1, so each returns false. But all three chunks are buffered: false is advice to the source, not a rejection."
              />
              <Quiz
                question="'readable' and 'data' together: what prints?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="While a 'readable' listener is attached the stream stays paused (readableFlowing is false). The 'data' listener doesn’t start the flow, and since this 'readable' handler never calls read(), no 'data' event fires."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
