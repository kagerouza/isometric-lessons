import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function FetchInSetupLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="fetch-in-setup.js"
        steps={steps}
        outputTitle="nuxt"
        legend={[
          { swatch: 'bg-stack', label: 'running now' },
          { swatch: 'bg-macro', label: 'at rest' },
          { swatch: 'bg-micro', label: 'fetched once, reused' },
          { swatch: 'bg-webapi', label: 'a second request, a value that differs' },
          { swatch: 'bg-neutral', label: 'not run' },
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
              A page’s setup runs twice on the first visit: on the server to make the HTML, then in the browser to{' '}
              <Term>hydrate</Term> it. Anything setup does, it does twice. <Code>$fetch</Code> is a plain request: it
              has no memory, so it asks the API again from the browser and may get a different answer.{' '}
              <Code>useFetch</Code> (and <Code>useAsyncData</Code>) fetch on the server, put the result in the{' '}
              <Term>payload</Term> sent with the HTML, and on hydration read it back by its <Term>key</Term> instead of
              asking again.
            </p>
            <KeyList>
              <KeyItem swatch="bg-micro" name="useFetch in setup">
                one request per page view, on the server; the browser reuses it. Data the page needs for its first
                render belongs here.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="$fetch in setup">
                one request on the server and another from the browser. Twice the load, and if the answer changed in
                between, a hydration mismatch.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="$fetch in a handler">
                a click, a form submit: it runs once, in the browser, when asked. This is where plain{' '}
                <Code>$fetch</Code> belongs.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="On the server, no network">
                <Code>$fetch</Code> to your own <Code>/api</Code> during a server render calls the handler directly in
                the same process.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Load data the page renders with useFetch or useAsyncData, never a bare await $fetch in setup.',
                'Use $fetch for actions: click handlers, form submits, things that run once in the browser.',
                'Keep two calls for the same data on one key (the same URL does this) so they share one result.',
                'Data only the browser should load (after the page shows) goes in onMounted or useFetch with server: false.',
                'If something prints “Hydration completed but contains mismatches”, look for code in setup that gives a different answer the second time.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="It looks fine in development">
                A local API answers the same way both times, so the second request goes unnoticed. It shows up in
                production as double load on the API, and as a flash when the value changed (a price, a stock count, a
                timestamp).
              </Trap>
              <Trap title="Dates and random values">
                The same thing happens without any fetch: <Code>new Date()</Code> or <Code>Math.random()</Code> in setup
                gives the server one value and the browser another. The{' '}
                <LessonLink course="vue" slug="ssr-and-hydration">
                  Vue SSR lesson
                </LessonLink>{' '}
                shows what hydration compares.
              </Trap>
              <Trap title="Same key, two requests on the server">
                Two components calling <Code>useFetch</Code> with the same URL share one result, but on the server each
                call still starts a request: the default <Code>{"dedupe: 'cancel'"}</Code> drops the first and starts
                again. <Code>{"dedupe: 'defer'"}</Code> makes the second wait for the first.
              </Trap>
              <Trap title="What the console shows">
                The sample is built with real Nuxt 4.7 (production build), served by its Node server and opened in
                headless Edge. The API runs on the server, so every hit is a <Code>server · </Code> line, even when the
                browser asked. A production build prints only the short mismatch line; development names the element.
                The other lines come from <Code>run.js</Code>, the driver.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this cart page? How many times does the cart API run for one visit?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. The API runs twice for one visit: once while the server renders, again when the browser hydrates. Use useFetch('/api/cart') so the browser reuses the server's result from the payload."
              />
              <Quiz
                filename="predict.js"
                question="Two avatars call useFetch on the same URL. How many requests, and where?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Both calls share one key, so both show the one result and the browser makes no request at all: it reads the payload. On the server each call starts a request, because the default dedupe: 'cancel' restarts it; dedupe: 'defer' makes it one."
              />
              <Quiz
                filename="predict.js"
                question="The stock count is fetched in onMounted. What is in the server HTML, and what does the browser show?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="onMounted runs only in the browser, so the server HTML shows ?, and one request goes out after hydration. That is fine for data the first paint doesn't need; useFetch with server: false (next lesson) does the same with a status."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
