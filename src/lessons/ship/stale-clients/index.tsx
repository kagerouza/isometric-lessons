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

export default function StaleClientsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="stale-clients.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'just deployed / in flight' },
          { swatch: 'bg-macro', label: 'an open tab or a file at rest' },
          { swatch: 'bg-micro', label: 'served, works' },
          { swatch: 'bg-webapi', label: 'gone: 404 for an old tab' },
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
              A deploy replaces the server, not the code already running in people’s browsers. A tab opened yesterday
              runs yesterday’s JavaScript, which <Term>still asks for yesterday’s files and endpoints</Term>. Split
              bundles make this worse: the chunk for a page is fetched only when the user goes there, long after the
              page loaded. So every deploy has a tail of old clients, and the server has to answer them.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="Content-hashed names">
                <Code>cart-3bfc26.js</Code>: the name changes when the content does. That makes the file safe to cache
                forever, and means old and new versions never overwrite each other.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Two cache rules">
                the HTML entry point is <Code>no-cache</Code> (revalidate every time), hashed assets are{' '}
                <Code>max-age=31536000, immutable</Code>.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="ChunkLoadError">
                an old tab asks for a chunk the deploy deleted. The button does nothing, and the server only sees a 404
                for a file nobody links to any more.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Old APIs">
                old code calls endpoints by their old names and shapes until the tab reloads.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Name built assets by content hash, cache them as immutable, and never cache the HTML that names them.',
                'Deploy by adding files, not replacing the folder. Keep the previous releases’ assets for days, then delete them.',
                'Catch chunk load failures and reload the page once, with a guard so a real outage doesn’t loop.',
                'Keep an API endpoint working for at least as long as old tabs live after you rename or reshape it.',
                'Send the current build id with responses, so a client can see it is stale and reload at a quiet moment.',
                'Watch 404s for /assets/ after a deploy: they are old clients failing, not broken links.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Caching the HTML">
                Giving index.html a max-age “for speed” means browsers keep asking for the old chunks after a deploy
                (quiz 1). If the old files are gone, the whole page breaks for up to that long.
              </Trap>
              <Trap title="CDNs keep things too">
                A CDN in front of the server caches what you tell it to. Purge or version the HTML on deploy, and check
                which cache headers the CDN passes on. See{' '}
                <LessonLink course="web" slug="caching">
                  HTTP caching
                </LessonLink>{' '}
                in the Web course.
              </Trap>
              <Trap title="Service workers pin old versions">
                A service worker serving a cached app shell can keep a tab on an old version across reloads until the
                worker updates. Plan its update flow along with the deploy.
              </Trap>
              <Trap title="What the console shows">
                The server is a real local HTTP server and the requests are real fetch calls; the “tabs” are variables
                that remember the chunk name their page gave them. The quizzes model the browser cache and the server as
                plain functions with a fake clock.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this pull request? It caches index.html for a day, like the assets. An hour later v2 is deployed. What does the browser do?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. The browser serves index.html from its cache without asking, so it still names v1’s chunk, which the deploy deleted. Every returning visitor gets a broken page for up to a day. Cache the HTML with no-cache."
              />
              <Quiz
                filename="predict.js"
                question="v2 renamed an endpoint. A tab opened before the deploy calls the old one. What does it get, and can it tell it is stale?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The old path is a 404, but the x-build header tells the tab a newer build answered, so it can reload instead of failing quietly. Better still, keep /api/cart as an alias until old tabs have gone."
              />
              <Quiz
                filename="predict.js"
                question="An old tab opens the cart after a deploy that deleted v1’s chunk. The app reloads once on a chunk load failure. What happens?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="The first load is a 404, the reload fetches the new index.html with v2’s chunk name, and the cart opens. The reloaded flag stops an endless reload loop if the new chunk fails too."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
