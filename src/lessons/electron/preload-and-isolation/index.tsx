import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function PreloadAndIsolationLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="preload-and-isolation.js"
        steps={steps}
        outputTitle="electron"
        legend={[
          { swatch: 'bg-stack', label: 'happening now' },
          { swatch: 'bg-macro', label: 'the preload’s own' },
          { swatch: 'bg-micro', label: 'kept apart / safe' },
          { swatch: 'bg-webapi', label: 'reached across or tampered' },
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
              The preload runs inside the renderer, before the page, with a little more power than the page: it can
              talk to main over IPC. <Term>Context isolation</Term> gives it its own JavaScript world: its own{' '}
              <Code>window</Code>, its own built-ins like <Code>Array.prototype</Code>. The page and the preload share
              the DOM, and nothing else, except what <Code>contextBridge.exposeInMainWorld</Code> hands across.
            </p>
            <KeyList>
              <KeyItem swatch="bg-micro" name="contextBridge">
                copies plain values and wraps functions as proxies into the preload. The exposed object is frozen in the
                page, and changes the page makes don’t reach the preload’s copy.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Sandbox">
                on by default since Electron 20: in Electron 45 the preload’s <Code>require</Code> gets only{' '}
                <Code>electron</Code> (older versions also allowed <Code>events</Code>, <Code>timers</Code> and{' '}
                <Code>url</Code>), never <Code>fs</Code> or <Code>path</Code>. Node work belongs in main.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Isolation off">
                one world for both. The page can read whatever the preload put on <Code>window</Code>, and can redefine
                built-ins that the preload’s code calls.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Keep contextIsolation and sandbox on. If a tutorial says to turn either off, find another tutorial.',
                'Expose functions through contextBridge, never objects with state the page is meant to change.',
                'Put secrets and Node work in main; the preload should only forward calls over IPC.',
                'Treat the arguments the page passes to an exposed function as untrusted input.',
                'Check process.contextIsolated in a test or at startup so a config change that turns it off is noticed.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Writing to an exposed object">
                Assigning to <Code>api.config.debug</Code> in the page fails silently outside strict mode, and the
                preload never sees it (quiz 1). Expose a function such as <Code>setDebug(on)</Code> instead.
              </Trap>
              <Trap title="Callbacks work here, not over IPC">
                contextBridge proxies functions, so <Code>api.onTick(cb)</Code> works. The same function sent on through{' '}
                <Code>ipcRenderer.invoke</Code> fails, because IPC copies with structured clone (quiz 3, and{' '}
                <LessonLink course="electron" slug="what-crosses-ipc">
                  What crosses IPC
                </LessonLink>
                ).
              </Trap>
              <Trap title="“module not found: path”">
                In a sandboxed preload, <Code>path</Code> and <Code>fs</Code> are missing. Turning the sandbox off to
                get them back gives an attacker who reaches the preload all of Node. Do the work in main.
              </Trap>
              <Trap title="What the console shows">
                The sample is a real Electron 39 app that opens two hidden windows in turn. Both the preload and the
                page log to the window’s console, so both print as <Code>page · </Code>.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this pull request? The page turns on debug logging by setting api.config.debug, and the preload reads it. What is printed?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. The page got a frozen copy of config, so the assignment is ignored, and the preload’s own config never changes. Expose a setDebug(on) function, and check its argument."
              />
              <Quiz
                filename="predict.js"
                question="A sandboxed preload (the default) tries to require three modules. What does it print?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="In Electron 45 a sandboxed preload can require only electron. events (allowed in older versions) and fs both throw, so anything else has to come from main over IPC."
              />
              <Quiz
                filename="predict.js"
                question="The page passes a callback to two exposed functions: one calls it in the preload, one sends it to main. What is printed?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="contextBridge proxies functions between worlds, so the callback runs twice. IPC copies arguments with structured clone, which refuses functions, so the invoke rejects."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
