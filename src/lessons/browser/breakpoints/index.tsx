import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function BreakpointsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="breakpoints.js"
        steps={steps}
        outputTitle="browser"
        legend={[
          { swatch: 'bg-stack', label: 'in play now' },
          { swatch: 'bg-macro', label: 'a line or value at rest' },
          { swatch: 'bg-micro', label: 'where it stopped, the answer' },
          { swatch: 'bg-webapi', label: 'the bad value' },
          { swatch: 'bg-neutral', label: 'never pauses' },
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
              A breakpoint is a question you ask the program: “stop here, and show me everything”. A plain one stops
              every time the line runs, which in a loop or a busy handler is too often to be useful. The variants all
              answer the same need, stopping only at the moment that matters: when a condition holds, when an event
              fires, when a request goes out, or when a DOM node changes. Once paused, the <Term>Scope</Term> and{' '}
              <Term>Call Stack</Term> panes tell you what you would otherwise have guessed with logs.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="Conditional breakpoint">
                pauses only when its expression is truthy. Right-click a line number → Add conditional breakpoint.
              </KeyItem>
              <KeyItem swatch="bg-neutral" name="Logpoint">
                a breakpoint that logs and never pauses. No file edit, no reload, nothing to forget to remove.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="DOM, event and fetch breakpoints">
                pause on whatever code changes a node (Elements → right-click → Break on), handles a click (Event
                Listener Breakpoints) or sends a request to a URL (XHR/fetch Breakpoints), when you don’t know the
                line yet.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Scope and Call Stack">
                every variable at the pause, and the chain of calls that led here. Click a frame to see its scope.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="Reading a pause">
            <p>
              The Sources panel highlights the line about to run, not the one that just ran: when the lesson pauses
              on <Code>total += item.price</Code>, total is still 3. The Scope pane splits variables into Block, Local,
              Closure, Script and Global; Script holds top-level <Code>const</Code>s like <Code>items</Code>. The step
              buttons are Step over (F10, run this line), Step into (F11, enter the function it calls), Step out
              (Shift+F11, finish this function) and Resume (F8). The Call Stack lists your frames newest first; the
              top one is often a helper, and the frame below it is the line that matters. When a library or framework
              fills the stack, add it to the <Term>ignore list</Term> (right-click a frame → Add script to ignore list,
              or Settings → Ignore list, which already holds <Code>node_modules</Code>): stepping skips it and the
              stack hides it. Reading stack traces without a debugger is covered in the{' '}
              <LessonLink course="debug" slug="stack-traces">
                Debugging course
              </LessonLink>
              .
            </p>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'In a loop or a hot handler, use a conditional breakpoint instead of clicking Resume until the bad case comes round.',
                'Keep conditions free of side effects: write ===, not =, and never call anything that changes state.',
                'Reach for a logpoint before adding console.log to the file: nothing to commit, nothing to clean up.',
                'When you know what changed but not who changed it, break on the DOM node, the event or the fetch, then read the Call Stack.',
                'Ignore-list libraries so Step into and the Call Stack stay inside your own code.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="A condition that changes the data">
                The condition is real JavaScript and it runs in the page. Quiz 1 types <Code>=</Code> for{' '}
                <Code>===</Code>: the breakpoint never pauses (the assignment returns 0, which is falsy), and every
                price is silently set to 0. The bug you were chasing is now a different bug.
              </Trap>
              <Trap title="debugger statements ship">
                A <Code>debugger</Code> line is a breakpoint written into the file. It does nothing for users without
                DevTools, and freezes the page for every colleague, tester and support person who has DevTools open.
                Lint it out (<Code>no-debugger</Code>) and use a breakpoint instead.
              </Trap>
              <Trap title="What the console shows">
                The sample is a small site served on localhost:5300 and opened in headless Edge. <Code>run.js</Code>{' '}
                drives it over the Chrome DevTools Protocol, the one the DevTools window uses:{' '}
                <Code>page.pause()</Code> is <Code>Debugger.setBreakpointByUrl</Code> with a condition,{' '}
                <Code>page.log()</Code> is the same call with <Code>console.log(…), false</Code> as the condition,{' '}
                <Code>page.breakOn()</Code> is <Code>DOMDebugger.setDOMBreakpoint</Code>, and{' '}
                <Code>page.paused()</Code> reads the <Code>Debugger.paused</Code> event and each scope’s properties.
                Lines starting <Code>browser ·</Code> are the page’s own console messages.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="The condition was meant to catch a negative price. What does the page log, and where does it pause?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="prices[i] = 0 is an assignment. It runs before every pass, sets the price to 0 and returns 0, which is falsy, so the debugger never pauses (paused() gives up and returns null) and the total comes out 0."
              />
              <Quiz
                filename="predict.js"
                question="lib.js is on the ignore list. Paused on the render() call, you press Step into. Where do you land?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Step into skips frames from ignore-listed scripts: render() runs in full and the debugger stops at the next line of your own code, onAdd line 3. Without the ignore list it would stop inside lib.js."
              />
              <Quiz
                filename="predict.js"
                question="Would you approve this PR? It leaves a debugger statement in sum(), arguing it only stops with DevTools open."
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="No. Any page with a debugger attached stops dead at that line, before the total is logged. That is every teammate and tester with DevTools open. Use a breakpoint, which lives in your DevTools and not in the bundle."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
