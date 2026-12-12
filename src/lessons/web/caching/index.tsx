import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function CachingLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="caching.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'request / in focus' },
          { swatch: 'bg-macro', label: 'cached or in flight' },
          { swatch: 'bg-micro', label: 'served from cache / 304' },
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
              The browser’s <Term>HTTP cache</Term> sits between <Code>fetch</Code> and the network. Every stored
              response carries two answers from the server: how long it is <Term>fresh</Term> (
              <Code>Cache-Control: max-age</Code>), and what version it is (<Code>ETag</Code>). While a copy is fresh
              the browser uses it without asking. Once it is stale, or when the request says <Code>no-cache</Code>, the
              browser <Term>revalidates</Term>: it sends the ETag back as <Code>If-None-Match</Code>, and a{' '}
              <Code>304</Code> with no body renews the copy.
            </p>
            <KeyList>
              <KeyItem swatch="bg-micro" name="Fresh">
                answered from the cache with no network traffic at all. The server cannot know it happened, and cannot
                take it back.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Revalidate">
                one round trip carrying only headers. Cheap in bytes, not free in time: the page still waits for the
                server.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Full response">
                no usable copy, or the version changed: <Code>200</Code> with a body, and the cache stores it again.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Cache-Control: max-age=N makes a response fresh for N seconds; during that time requests never reach the server.',
                'no-cache does not mean "don’t cache": it means store it, but revalidate before every use.',
                'no-store means never write it to the cache at all: every request is a full request.',
                'A matching If-None-Match gets 304 Not Modified with no body; fetch still resolves with status 200 and the cached body.',
                'fetch’s cache option overrides the headers for one request: no-cache revalidates, reload skips the cache and refreshes it, no-store bypasses it.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="A long max-age on a URL that changes">
                If <Code>/app.js</Code> is fresh for a year, a deploy cannot reach browsers that already have it. Put a
                content hash in the file name (<Code>app.3f9c.js</Code>) and give the HTML <Code>no-cache</Code>.
              </Trap>
              <Trap title="Reading a 304 in your code">
                You will almost never see one: the browser turns it into the cached 200 before <Code>fetch</Code>{' '}
                resolves. Look for revalidations in DevTools’ Network panel instead.
              </Trap>
              <Trap title="ETags behind a load balancer">
                If each server computes a different ETag for the same file, every revalidation misses and turns into a
                full download.
              </Trap>
              <Trap title="What the console shows">
                The server reports what it received through <Code>/log</Code>, so every line is printed by the page, in
                order. Run in headless Edge against a local Node server; output is identical on every run.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="The response says Cache-Control: no-store. Three plain fetches: what does the page print?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="no-store means the response is never written to the cache, so there is no copy and no ETag to send back. Every fetch is a full request with a new body."
              />
              <Quiz
                filename="predict.js"
                question="Now the response says Cache-Control: no-cache. What does the server see?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="no-cache stores the response but forbids using it without asking. Fetches 2 and 3 each revalidate with If-None-Match: &quot;v1&quot;, get a 304, and return the cached body #1."
              />
              <Quiz
                filename="predict.js"
                question="The middle fetch uses cache: 'reload'. What do the three fetches print?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="reload goes to the network without If-None-Match, so the server sends body #2 in full, and the browser stores it. The third fetch finds that fresh copy and never reaches the server."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
