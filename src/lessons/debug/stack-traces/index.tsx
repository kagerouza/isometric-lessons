import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function StackTracesLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="stack-traces.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'running now' },
          { swatch: 'bg-macro', label: 'on the stack' },
          { swatch: 'bg-micro', label: 'first frame of your code' },
          { swatch: 'bg-webapi', label: 'where it threw' },
          { swatch: 'bg-neutral', label: 'waiting, rebuilt or gone' },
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
              A <Term>stack trace</Term> is a photo of the call stack taken when the error object was created. Each
              line is a <Term>frame</Term>: a function that was running, and the line it had reached. The top line is
              where the error started; every line below it is the caller of the line above. Your job is to find the
              first frame that is your code, read that line, then walk down until you see why it got bad input.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="Synchronous code">
                the trace is the whole story: every caller is still on the stack, all the way to the top level.
              </KeyItem>
              <KeyItem swatch="bg-neutral" name="After an await">
                the real stack starts at the resumed function. V8 adds <Code>at async …</Code> lines by following
                the chain of functions awaiting it. Those lines are rebuilt, and they only appear where something
                actually awaited.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Callbacks: timers, events, streams">
                the trace starts at the callback. Whoever scheduled it has already returned and is not in the trace.
                To find it, search for where the callback is registered, or log a trace when you register it.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Read from the top, skip built-in frames (JSON.parse, node:internal, node_modules), and start at the first frame of your code.',
                'The line number in a frame is the call that was in progress, not necessarily the line that is wrong.',
                'Lines marked "at async" come from the await chain, not from the stack. Without an await, there is no line.',
                'A callback’s trace begins at the callback; the code that scheduled it is lost.',
                'Only 10 frames are kept by default. Raise Error.stackTraceLimit while debugging deep recursion.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="return without await drops a frame">
                <Code>return load()</Code> hands back the promise and finishes the function, so it is not waiting
                when the error happens and gets no <Code>at async</Code> line. <Code>return await load()</Code> keeps
                it in the trace.
              </Trap>
              <Trap title="Anonymous functions are hard to find">
                Arrow functions passed inline show up without a name, or with a made-up one such as{' '}
                <Code>Timeout._onTimeout</Code>. Give callbacks you may debug a name, like <Code>tick</Code> here.
              </Trap>
              <Trap title="The top frame is often not yours">
                Errors thrown by built-ins and libraries start in their code. The useful line is usually two or three
                frames down, where your code called them with bad input.
              </Trap>
              <Trap title="What the console shows">
                The sample trims each frame to <Code>at fn · line N</Code> and hides <Code>node:internal</Code> frames
                so the output does not depend on your path. A real trace also prints the file path and column. Run
                with Node 26.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="The second item has no price. What are the message and the first three frames?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="The error happens inside the arrow function passed to map, which has no name, so its frame prints only a path. Below it are the built-in Array.map and then total, the first named frame of your code. Name the callback and the trace reads better."
              />
              <Quiz
                filename="predict.js"
                question="Would you approve withoutAwait? What 'at async' lines does each trace have?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="withAwait is still waiting on load when it throws, so V8 can add 'at async withAwait'. withoutAwait returned load's promise and finished, so the trace has no async line at all. Prefer return await inside try blocks and anywhere the trace matters."
              />
              <Quiz
                filename="predict.js"
                question="down(50) recurses 50 times before throwing. How many frames does each trace show?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="V8 keeps 10 frames by default, so the first trace only shows the deepest calls. With Error.stackTraceLimit = Infinity it keeps all 51 down frames plus the top level and Node's module loader frames."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
