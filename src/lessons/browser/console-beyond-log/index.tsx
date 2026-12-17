import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function ConsoleBeyondLogLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="console-beyond-log.js"
        steps={steps}
        outputTitle="browser"
        legend={[
          { swatch: 'bg-stack', label: 'in play now' },
          { swatch: 'bg-macro', label: 'a file, node or value at rest' },
          { swatch: 'bg-micro', label: 'what the prompt answered, the value now' },
          { swatch: 'bg-webapi', label: 'a stale preview' },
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
              The Console is two things in one panel. It is a <Term>log</Term>: every <Code>console.log</Code> the page
              makes lands there as a message with a short preview. And it is a <Term>prompt</Term>: what you type runs
              inside the page, in its global scope, with a few extra helpers that only exist at the prompt. Most of
              the Console’s surprises come from mixing the two up, above all from reading an old message as if it
              showed the present.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="$0">
                the node selected in Elements. <Code>$1</Code> to <Code>$4</Code> are the ones you selected before
                it, and <Code>$_</Code> is the last value the prompt printed.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="$$ and $">
                <Code>$$(sel)</Code> is <Code>querySelectorAll</Code> returning a real array; <Code>$(sel)</Code> is{' '}
                <Code>querySelector</Code> (unless the page defines its own <Code>$</Code>, like jQuery).
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Page variables">
                globals and top-level <Code>const</Code>/<Code>let</Code> of classic scripts are readable by name.
                Module scripts and bundled apps keep theirs private.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="The preview">
                the collapsed one-liner is a snapshot from when the message was logged. Expanding it reads the
                object as it is now.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="Reading the Console">
            <p>
              A message is a reference to a live object plus a preview. The preview never changes; the properties
              you see after clicking ▶ are fetched at that moment, and DevTools puts a small “i” next to them that
              says “value evaluated just now”. To keep a value as it was, log a copy: <Code>[...list]</Code>,{' '}
              <Code>{'{ ...obj }'}</Code>, <Code>structuredClone(obj)</Code>, or <Code>JSON.stringify(obj)</Code>.
              Other prompt helpers worth knowing: <Code>copy(value)</Code> puts a value on your clipboard as JSON,{' '}
              <Code>console.table(rows)</Code> draws an array of objects as a sortable table,{' '}
              <Code>monitorEvents($0, 'click')</Code> logs every event on a node, <Code>getEventListeners($0)</Code>{' '}
              lists its handlers, and <Code>queryObjects(Map)</Code> finds every live Map. The eye icon (Live
              expression) re-runs an expression every quarter second, which beats sprinkling logs when you watch one
              value. When an object grows over time, a heap snapshot is the tool; see the{' '}
              <LessonLink course="debug" slug="heap-snapshots">
                Debugging course
              </LessonLink>
              .
            </p>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Treat a collapsed log line as a snapshot from when it was logged; expanding it shows the object now.',
                'Log a copy (spread, structuredClone, JSON.stringify) when you need to see a value as it was at that line.',
                'Select a node in Elements and use $0 instead of writing a selector to find it again.',
                'Use $$(sel) when you want to count, map or filter elements: it returns an array, not a NodeList.',
                'Don’t expect the prompt to see a module’s or a bundle’s variables; expose one on window while you debug, or pause inside the code.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="“The console says it’s still 2”">
                A log line you read a minute after it was written is old news. Quiz 3 is a real PR built on that
                mistake: the preview showed <Code>items: 2</Code>, the code had already set it to 0, and a second
                listener was about to ship to fix a bug that didn’t exist.
              </Trap>
              <Trap title="ReferenceError at the prompt">
                In a <Code>type="module"</Code> script or a Vite or webpack bundle, top-level variables live in module
                scope, not the global one. The prompt says <Code>is not defined</Code> even though the code clearly
                uses the name. Set a breakpoint inside the module and the prompt evaluates in that scope instead.
              </Trap>
              <Trap title="What the console shows">
                The sample is a small site served on localhost:5300 and opened in headless Edge. <Code>run.js</Code>{' '}
                drives it over the Chrome DevTools Protocol, the one the DevTools window uses:{' '}
                <Code>page.inspect()</Code> is <Code>DOM.setInspectedNode</Code>, <Code>page.console()</Code> is{' '}
                <Code>Runtime.evaluate</Code> with the command-line API on (that is what makes <Code>$0</Code> and{' '}
                <Code>$$</Code> exist), and <Code>expand()</Code> is <Code>Runtime.getProperties</Code> on the logged
                object. Lines starting <Code>browser ·</Code> are the page’s own console messages.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="The same cart, but app.js is loaded as a module. What does the prompt print for cart?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="A module’s top-level const belongs to the module, not to the global scope the prompt evaluates in. The code works and logs 2; the prompt can’t see the name, so it throws, and typeof gives 'undefined'."
              />
              <Quiz
                filename="predict.js"
                question="The page logs the array, then a copy of it, then pushes 'Milk'. What does expanding each message show?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Both previews say ['Tea'] because both were taken at log time. Expanding the first reads the original array, which now has Milk in it; the copy was a different array that nothing changed."
              />
              <Quiz
                filename="predict.js"
                question="Would you approve this PR? The author clicked Buy, saw cart {items: 2, total: 7} in the console and concluded the reset never runs."
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="No. The handler logs before it resets, and the preview is frozen at that moment. Expanding the message, or asking for cart.items, shows 0: the reset works. A second listener fixes nothing."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
