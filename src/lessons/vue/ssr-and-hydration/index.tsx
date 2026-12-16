import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function SsrAndHydrationLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="ssr-and-hydration.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'running now' },
          { swatch: 'bg-macro', label: 'state or HTML at rest' },
          { swatch: 'bg-micro', label: 'rendered, hydrated, interactive' },
          { swatch: 'bg-webapi', label: 'leaked between requests, mismatched' },
          { swatch: 'bg-neutral', label: 'static HTML, no handlers yet' },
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
              Server rendering runs your components twice. On the server, <Code>renderToString</Code> runs each{' '}
              <Code>setup</Code> and render once and returns HTML: no DOM, no mounted hooks, no watchers firing. In the
              browser, <Term>hydration</Term> runs <Code>setup</Code> again and walks the HTML that is already there,
              adopting each node and attaching listeners instead of creating anything. That only works if the browser
              renders exactly what the server did. The React course’s hydration lesson is the same contract; Nuxt is the
              Vue framework that wires it for you.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="One process, many requests">
                module-level state on the server is shared by every request. Per-request state goes in the app:
                create the app, the pinia and the router inside the request handler.
              </KeyItem>
              <KeyItem swatch="bg-neutral" name="HTML first">
                the user sees the page before any JavaScript runs, but it does nothing until hydration.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Adopt, don’t rebuild">
                hydration keeps the server’s DOM nodes and adds behaviour to them.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Same input, same output">
                the browser needs the server’s data (serialized into the page) and code that renders the same way: no
                random ids, no times, no browser-only branches during render.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Create the app, the pinia store and the router per request; keep nothing about a user in module variables.',
                'Send the state the server used to the browser (Pinia: serialize pinia.state.value) and start the client from it.',
                'Use useId() for ids, not a counter; avoid Date.now(), Math.random() and locale-dependent formatting during render.',
                'Put browser-only work (window, localStorage, measuring) in onMounted, which only runs in the browser.',
                'Treat a hydration mismatch warning as a bug: Vue patches the text, but the user saw the wrong value first.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Watchers on the server">
                A non-immediate <Code>watch</Code> never fires during SSR, and <Code>onMounted</Code> never runs. Code that
                relies on them to load data renders the empty state on the server.
              </Trap>
              <Trap title="Production says less">
                In production Vue logs only Hydration completed but contains mismatches, with no detail, unless you
                build with <Code>__VUE_PROD_HYDRATION_MISMATCH_DETAILS__</Code>. Catch mismatches in development.
              </Trap>
              <Trap title="Async setup is awaited">
                <Code>renderToString</Code> waits for <Code>async setup()</Code>, so slow data delays the whole page.
                Fetch in parallel, or stream with <Code>renderToWebStream</Code>.
              </Trap>
              <Trap title="What the console shows">
                The sample runs with real Vue 3.5 in Node. The server and the “browser” (jsdom) share one process, so
                the browser part sees visits already at 2; a real browser starts at 0. Vue’s warnings show their first
                line only.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this field? The server renders it, then the browser hydrates it. What prints?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. The counter lives in the module, so the second render gets f2 while the HTML says f1: an attribute mismatch on both elements. On a real server the counter keeps climbing across requests. Use useId(), which gives the same id on both sides."
              />
              <Quiz
                filename="predict.js"
                question="setup logs, registers onMounted and a watch, then changes n. What does the server print?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="On the server only setup and the render run. onMounted never fires and watchers don’t trigger, so changed and mounted never print. The HTML has the value n had when it rendered: 2."
              />
              <Quiz
                filename="predict.js"
                question="Price has an async setup and no Suspense. What does renderToString return?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="renderToString awaits every async setup before it finishes the string, so the price is in the HTML. In the browser the same component would still need a Suspense."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
