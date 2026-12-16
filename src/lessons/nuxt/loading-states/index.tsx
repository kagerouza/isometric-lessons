import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function LoadingStatesLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="loading-states.js"
        steps={steps}
        outputTitle="nuxt"
        legend={[
          { swatch: 'bg-stack', label: 'in play now' },
          { swatch: 'bg-macro', label: 'at rest' },
          { swatch: 'bg-micro', label: 'data arrived, rendered' },
          { swatch: 'bg-webapi', label: 'still loading' },
          { swatch: 'bg-neutral', label: 'not fetched' },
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
              <Code>useFetch</Code> gives you <Code>data</Code>, a <Term>status</Term> (<Code>idle</Code>,{' '}
              <Code>pending</Code>, <Code>success</Code>, <Code>error</Code>) and <Code>refresh</Code>. Two options decide
              when the page waits. On the server, a render always waits for the fetches that run there, so the HTML has
              the data. <Code>lazy: true</Code> changes only navigation in the browser: the new page renders at once and
              the data follows. <Code>server: false</Code> skips the server entirely and fetches after hydration.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="Default">
                the server waits; a link click waits too (the old page stays) until the data is there.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="lazy: true">
                the server still waits; a link click shows the page with status <Code>pending</Code> and empty data first.
              </KeyItem>
              <KeyItem swatch="bg-neutral" name="server: false">
                the server HTML has no data (status <Code>idle</Code>); the browser fetches after hydration.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Watched inputs">
                refs in <Code>query</Code> are watched: change one and it fetches again.{' '}
                <Code>refresh()</Code> asks again with the same inputs.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Use lazy where an instant navigation matters more than a complete first frame, and handle empty data everywhere you read it.',
                'Use server: false only for data the server can’t or shouldn’t fetch (per-user, browser-only, not needed in the HTML).',
                'Pass refs in query, never .value, if a change should fetch again.',
                'With server: false, base the first render on data alone; status and pending already differ during hydration.',
                'Call refresh() after you change something on the server, instead of reloading the page.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="lazy doesn’t speed up the first load">
                A full page load renders on the server, and the server waits for the data whatever <Code>lazy</Code>{' '}
                says. Only links clicked inside the app render before their data arrives.
              </Trap>
              <Trap title="A crash that only happens on navigation">
                A lazy page that reads <Code>data.value.length</Code> works on a full load (the server filled it) and throws
                after a link click (empty data). Test lazy pages by navigating to them.
              </Trap>
              <Trap title="server: false and status in the template">
                The server renders <Code>idle</Code>, but by the time the browser hydrates, the fetch has started and
                status is <Code>pending</Code>, so Vue reports a mismatch. Render from <Code>data</Code>, which is empty
                on both sides at that moment.
              </Trap>
              <Trap title="What the console shows">
                The sample is built with real Nuxt 4.7 (production build), served by its Node server and opened in
                headless Edge. The API waits 600 ms and returns its hit count inside the data, so the order of lines comes
                from the browser alone. The driver, <Code>run.js</Code>, clicks and waits 800 ms before reading the page.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this change? What happens on a full load of /orders, and after clicking the link?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. A full load works: the server waited, so data has two orders. After a link click the lazy page renders before the data, data is still empty, and data.length throws. Guard it (data?.length) or show a loading state."
              />
              <Quiz
                filename="predict.js"
                question="The button changes q to jam. How many search requests are made, and for what?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="One, on the server, for tea. The query got q.value, the string 'tea', not the ref, so nothing watches q and the click fetches nothing. Pass query: { q } (the ref) to fetch again."
              />
              <Quiz
                filename="predict.js"
                question="The tips load with server: false. What does the server send, and what happens in the browser?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="The server renders status idle. In the browser the fetch has started before hydration, so status is pending and Vue reports a mismatch, then the tip renders. Base the first render on data instead of status."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
