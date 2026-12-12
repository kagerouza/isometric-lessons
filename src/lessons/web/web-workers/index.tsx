import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps, LessonLink } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function WebWorkersLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="web-workers.html"
        steps={steps}
        outputTitle="browser"
        legend={[
          { swatch: 'bg-stack', label: 'in focus this step' },
          { swatch: 'bg-macro', label: 'in the worker' },
          { swatch: 'bg-micro', label: 'arrived intact' },
          { swatch: 'bg-webapi', label: 'refused / changed' },
          { swatch: 'bg-neutral', label: 'main thread' },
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
              A <Term>worker</Term> is a second JavaScript thread with its own heap, globals and event loop. The two
              threads share no variables. <Code>postMessage</Code> is the only door, and by default it does not pass
              the value itself: it runs <Term>structured clone</Term>, which serialises the value on one side and
              builds a fresh copy on the other. A <Term>transfer</Term> is the exception: listed buffers change owner
              instead of being copied. To share memory between threads for real, see{' '}
              <LessonLink course="js" slug="workers-atomics">Workers, SharedArrayBuffer and Atomics</LessonLink> in the JavaScript course.
            </p>
            <KeyList>
              <KeyItem swatch="bg-micro" name="Cloned intact">
                primitives, plain objects and arrays, <Code>Date</Code>, <Code>RegExp</Code>, <Code>Map</Code>,{' '}
                <Code>Set</Code>, <Code>ArrayBuffer</Code> and typed arrays, <Code>Blob</Code> and <Code>File</Code>,
                errors, and cyclic references.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Refused or changed">
                functions throw <Code>DataCloneError</Code>, including a method on an object literal. Class instances
                arrive as plain objects: own fields only, no prototype, no methods, no getters.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Transferred">
                <Code>ArrayBuffer</Code>, <Code>MessagePort</Code>, <Code>ImageBitmap</Code>,{' '}
                <Code>OffscreenCanvas</Code> and streams. The receiver gets the original; the sender’s copy is detached.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'postMessage clones synchronously, before it returns. A DataCloneError is thrown right there, and nothing is sent.',
                'Each message is cloned on its own: two messages carrying the same object produce two unrelated copies.',
                'Cloning cost grows with the data. For large binary data, transfer the buffer: it moves in constant time.',
                'A transferred ArrayBuffer is detached: byteLength is 0 and creating a view on it throws a TypeError.',
                'Replies are message events, so they run only after the current script and its microtasks finish.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Methods vanish silently">
                A method on an object literal throws <Code>DataCloneError</Code>, but a method on a class lives on the
                prototype, which is not cloned. The message goes through and <Code>user.hi</Code> is simply{' '}
                <Code>undefined</Code> in the worker.
              </Trap>
              <Trap title="Transferring a view, not its buffer">
                The transfer list takes buffers, not views. Pass <Code>[view.buffer]</Code>; the whole buffer moves,
                including parts other views on the sender were using.
              </Trap>
              <Trap title="structuredClone is the same algorithm">
                <Code>structuredClone(value)</Code> runs the exact clone postMessage uses, on the same thread. It is
                the quickest way to test what a message will look like on the other side.
              </Trap>
              <Trap title="What the console shows">
                The worker script is the <Code>data-file</Code> block, served at <Code>/worker.js</Code> by the same
                local server as the page. The sample runs in headless Edge; its output is the same on every run.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.html"
                question="structuredClone an object that points to itself. What is logged?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="Structured clone keeps the shape of the graph, so b.self points to b, the copy, not to a. Everything is new: b is not a, and b.when is a new Date with the same time, 0."
              />
              <Quiz
                filename="predict.html"
                question="Clone a buffer with transfer, then try to read the original."
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="transfer moves the 4 bytes to the new buffer and detaches the old one, whose byteLength drops to 0. Creating a Uint8Array over a detached buffer throws a TypeError."
              />
              <Quiz
                filename="predict.html"
                question="Post an object literal with a method, then a class instance. What does the page log?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="The literal’s hi is an own property holding a function, so postMessage throws DataCloneError. The User’s hi lives on User.prototype, which clone ignores: the message goes through, and in the worker typeof data.hi is undefined."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
