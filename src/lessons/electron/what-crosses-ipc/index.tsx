import { LessonPlayer } from '../../../components/LessonPlayer'
import {
  Article,
  Code,
  KeyItem,
  KeyList,
  LessonLink,
  Rules,
  Section,
  Term,
  Trap,
  Traps,
} from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function WhatCrossesIpcLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="what-crosses-ipc.js"
        steps={steps}
        outputTitle="electron"
        legend={[
          { swatch: 'bg-stack', label: 'crossing now' },
          { swatch: 'bg-macro', label: 'held in main' },
          { swatch: 'bg-micro', label: 'arrived intact / the fix' },
          { swatch: 'bg-webapi', label: 'lost, changed or refused' },
          { swatch: 'bg-neutral', label: 'idle' },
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
              Main and the page are different processes with different memory. Nothing is shared between them: every
              argument and every reply is <Term>copied with structured clone</Term>, the same algorithm{' '}
              <Code>postMessage</Code> uses for workers. The copy keeps data and drops behaviour. Treat IPC like a
              network call between two programs, not like calling a function in the same program.
            </p>
            <KeyList>
              <KeyItem swatch="bg-micro" name="Survives">
                plain objects and arrays, strings, numbers, booleans, <Code>null</Code>, <Code>undefined</Code>,{' '}
                <Code>Date</Code>, <Code>Map</Code>, <Code>Set</Code>, <Code>RegExp</Code>, typed arrays, and cycles
                (an object that refers to itself).
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Lost">
                prototypes, so class methods and getters; property descriptors; symbol keys. A <Code>Buffer</Code>{' '}
                arrives as a <Code>Uint8Array</Code>.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Refused">
                functions, DOM nodes, and objects holding native resources. One of them anywhere in a reply makes the
                whole reply fail with “An object could not be cloned”.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Errors">
                a handler that throws reaches the page as a plain <Code>Error</Code> whose message wraps the original.
                The class, <Code>code</Code> and any other fields stay in main.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Send plain data over IPC: objects, arrays, strings, numbers. Rebuild a class on the other side if you need its methods.',
                'Return failures as values ({ ok: false, code }) instead of throwing, when the page has to react to the kind of failure.',
                'Never put a function in a reply. For callbacks, have main send events on a channel and let the preload expose a subscribe function.',
                'Check what the page receives in a test that goes through real IPC, not by calling the handler directly in main.',
                'Keep replies small. Every reply is copied: sending a large object again and again costs time in both processes.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Tests that call the handler">
                A unit test that calls the handler function in main gets the real class back, methods and all. The bug
                only shows up once the value goes through IPC. Test through IPC, or check that a reply equals{' '}
                <Code>structuredClone(reply)</Code>.
              </Trap>
              <Trap title="TypeScript says it’s fine">
                A shared type such as <Code>Promise&lt;Order&gt;</Code> on both sides compiles happily, but the page
                never gets an <Code>Order</Code>. Type IPC replies as plain data (an interface with fields only).
              </Trap>
              <Trap title="It’s not JSON either">
                Unlike <Code>JSON.stringify</Code>, structured clone keeps <Code>Date</Code>, <Code>Map</Code>,{' '}
                <Code>undefined</Code> and cycles. Code that assumes JSON rules (a date as a string) breaks the other
                way.
              </Trap>
              <Trap title="What the console shows">
                The sample is a real Electron 39 app with one hidden window. <Code>page · </Code> lines are the page’s
                console, <Code>main · </Code> lines the main process. Electron prints a stack trace under main’s error
                lines; it is left out. Web workers copy data the same way: see{' '}
                <LessonLink course="web" slug="web-workers">
                  Web workers
                </LessonLink>
                .
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this pull request? The handler returns the User model as is, so the page can show user.fullName. What does the page print?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. fullName is a getter on User's prototype, and the clone copies only own data fields: first and last arrive, fullName doesn't. Return { first, last, fullName: user.fullName } from the handler, or build the name in the page."
              />
              <Quiz
                filename="predict.js"
                question="The handler throws an Error with a code field. The second handler returns the code as a value. What does the page print?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Main logs the thrown error, and the page's error has only a rewritten message: code is undefined. The returned object is plain data, so its code arrives. Return failures the page has to tell apart."
              />
              <Quiz
                filename="predict.js"
                question="The reply refers to itself, holds a Set and has a field set to undefined. What does the page print?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="Structured clone keeps cycles, so c.self is c. It copies Sets as Sets and keeps a field whose value is undefined. JSON.stringify would have thrown on the cycle, turned the Set into {} and dropped note."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
