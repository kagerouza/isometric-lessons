import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function OverridesAndMocksLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="overrides-and-mocks.js"
        steps={steps}
        outputTitle="browser"
        legend={[
          { swatch: 'bg-stack', label: 'in play now' },
          { swatch: 'bg-macro', label: 'a file at rest' },
          { swatch: 'bg-micro', label: 'the fix, what the page shows' },
          { swatch: 'bg-webapi', label: 'broken, failed, blocked' },
          { swatch: 'bg-neutral', label: 'on the server, never asked for' },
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
              Between the page and the server sits your browser, and DevTools can answer a request before it leaves.
              An <Term>override</Term> replaces a file or an API response with your own copy; a{' '}
              <Term>block</Term> makes the request fail outright. Both happen only in your browser, only while DevTools
              is open, so you can try a fix on production, or show the UI an empty list or a 500, without touching the
              server or anyone else’s session.
            </p>
            <KeyList>
              <KeyItem swatch="bg-micro" name="Local Overrides">
                Sources → Overrides → Select folder. Any file you then edit and save in Sources (or in Elements’
                Styles) is written to that folder and served from it on every load.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Override content and headers">
                right-click a row in Network → Override content (the response body) or Override headers. Same
                folder, same mechanism, for fetch responses too.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Request blocking">
                right-click → Block request URL, or the Network request blocking drawer with patterns like{' '}
                <Code>*/api/*</Code>. The request fails as if the network dropped it.
              </KeyItem>
              <KeyItem swatch="bg-neutral" name="The real server">
                never sees an overridden or blocked request, and neither does any other user.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="Reading what is overridden">
            <p>
              Overrides live in a folder on your disk, one subfolder per host, and they stay on until you untick{' '}
              <Term>Enable Local Overrides</Term> or delete the file. Network marks every overridden row with a purple
              dot next to its name, and the Sources → Overrides tab lists every file you replaced. Blocked rows read{' '}
              <Code>blocked: inspector</Code> (DevTools’ name for itself) in red. Before you report “the API returns
              an empty list”, check for that dot: a mock you made yesterday is the most common false alarm. To try a
              fix in a bundled app, override the built file and search in it, or use source maps; see the{' '}
              <LessonLink course="debug" slug="source-maps">
                Debugging course
              </LessonLink>
              . Overrides change the response, not the request: to see what a slow network does, throttle instead.
            </p>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Try a one-line fix on the live site with an override before you build and deploy it.',
                'Test empty, error and slow states by overriding the response, not by waiting for the backend to break.',
                'Block a request to see what happens when there is no response at all: that path usually has no catch.',
                'Reload after adding an override: it changes the next request, not what the page already loaded.',
                'Turn overrides off when you are done, and check the purple dot before blaming the API.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="“It works on my machine”, literally">
                Your override fixed the page for you and nobody else. Copy the change into the source and ship it;
                the override folder is not a deploy. The reverse also bites: an old override can hide a fix that did
                ship.
              </Trap>
              <Trap title="A 500 and a blocked request are different tests">
                A mocked 500 is a response, so <Code>fetch</Code> resolves and <Code>res.ok</Code> is false. A blocked
                request has no response, so <Code>fetch</Code> rejects. The lesson’s app handles the first and crashes
                on the second: test both.
              </Trap>
              <Trap title="What the console shows">
                The sample is a small site served on localhost:5300 and opened in headless Edge. <Code>run.js</Code>{' '}
                drives it over the Chrome DevTools Protocol, the one the DevTools window uses:{' '}
                <Code>page.override()</Code> turns on <Code>Fetch.enable</Code> and answers matching requests with{' '}
                <Code>Fetch.fulfillRequest</Code>, the mechanism behind Local Overrides, and <Code>page.block()</Code>{' '}
                is <Code>Network.setBlockedURLs</Code>. <Code>served()</Code> is the test server’s own log, which is
                how the lesson shows that an overridden file never reached it. Lines starting <Code>browser ·</Code>{' '}
                are the page’s own console messages.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="The override is added after the page has loaded. What does the page show before and after Refresh?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="An override answers requests made after it is set. The first fetch already happened, so the page still says 1. Refresh fetches again, gets the overridden [], and says 0."
              />
              <Quiz
                filename="predict.js"
                question="The API is mocked as a 500. What do the page, the Network panel and the server each see?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The page and the Network row both see a 500, because to the browser it is a real response. The server’s log has the page and app.js but no /api/todos: the mock answered before the request left."
              />
              <Quiz
                filename="predict.js"
                question="Would you approve this PR? It adds an empty state for when the API returns []."
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="No. todos === [] compares with a new array, so it is never true, and an empty list shows “0 todos”. Overriding the API with [] shows it in one reload; check todos.length === 0 instead."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
