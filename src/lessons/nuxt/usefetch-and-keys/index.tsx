import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function UseFetchAndKeysLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="usefetch-and-keys.js"
        steps={steps}
        outputTitle="nuxt"
        legend={[
          { swatch: 'bg-stack', label: 'the call or key in play' },
          { swatch: 'bg-macro', label: 'data at rest, in the payload' },
          { swatch: 'bg-micro', label: 'fetched once and reused' },
          { swatch: 'bg-webapi', label: 'the wrong data, a shared key' },
          { swatch: 'bg-neutral', label: 'not involved' },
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
              <Code>useFetch</Code> is <Code>$fetch</Code> plus a <Term>key</Term>. On the server it fetches and stores
              the result under the key; the result goes into the page’s payload; in the browser, the same call finds its
              key in the payload and uses that instead of fetching again. The key is the identity of the data: two
              calls with one key are one piece of data, whatever URL or query each one passed.
            </p>
            <KeyList>
              <KeyItem swatch="bg-micro" name="Fetched once">
                during SSR the API is called; hydration reads the payload. In this sample: three hits, all on the server.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Automatic key">
                without <Code>key</Code>, Nuxt derives one from the URL and options, so different requests get different
                entries.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="A shared key">
                calls that share a key share the entry and its request: the later call’s options are ignored.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Reactive options">
                a ref in <Code>query</Code> (or a getter URL) refetches when it changes, in the browser.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Leave key out unless you need to share or refresh the data elsewhere; then make it unique per request (`product-${id}`).',
                'Use useFetch (or useAsyncData) for data the page renders, so it is fetched once on the server; use $fetch in event handlers.',
                'Cut the response down with pick or transform, or better in the API: the whole result goes into the HTML.',
                'Put refs in query to refetch when they change, instead of a watch that calls refresh.',
                'Use server: false only for data that must not or need not be in the HTML; the page shows its loading state first.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="A copied key">
                Copying a useFetch call and changing the URL but not the key gives the copy the first call’s data, with
                no warning. Search for duplicate keys in review.
              </Trap>
              <Trap title="$fetch in setup fetches twice">
                Plain <Code>$fetch</Code> at the top of setup runs on the server and again in the browser, because
                nothing stores its result in the payload. The{' '}
                <LessonLink course="vue" slug="ssr-and-hydration">
                  Vue hydration lesson
                </LessonLink>{' '}
                shows the mismatch that can follow.
              </Trap>
              <Trap title="data starts empty when the fetch is not awaited">
                With <Code>server: false</Code> or <Code>lazy: true</Code>, <Code>data</Code> is <Code>undefined</Code>{' '}
                at first: render a loading state and use <Code>status</Code>, don’t assume the value is there.
              </Trap>
              <Trap title="What the console shows">
                The sample is built with real Nuxt 4.7 (production build) and opened in headless Edge. The API runs on the
                server, so every hit prints as <Code>server · api hit</Code>, whichever side asked for it. The{' '}
                <Code>browser · </Code> line is the page’s setup in Edge. The rest is printed by <Code>run.js</Code>,
                which reads the payload script with <Code>eval</Code>.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this header? It only shows a count. Is the last product in the HTML?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. The template shows one number, but useFetch puts the whole response in the payload: all 300 products travel in the HTML to show a count. Use transform: (d) => d.length, or an API that returns the count."
              />
              <Quiz
                filename="predict.js"
                question="page is a ref in query. What happens when the button is clicked?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Page 1 is fetched during SSR. The click changes page, and useFetch watches its query, so the browser fetches page 2 and the paragraph updates. No watch or refresh needed."
              />
              <Quiz
                filename="predict.js"
                question="With server: false, what is in the server HTML, and what does the browser show?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="The server skips the fetch, so the HTML says loading and the payload has no data. After hydration the browser calls the API (the server line) and the paragraph shows the news."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
