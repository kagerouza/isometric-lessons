import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function DeploysAndCachingLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="deploys-and-caching.js"
        steps={steps}
        outputTitle="browser"
        legend={[
          { swatch: 'bg-stack', label: 'in play now' },
          { swatch: 'bg-macro', label: 'a file or setting at rest' },
          { swatch: 'bg-micro', label: 'loaded, fresh, the fix' },
          { swatch: 'bg-webapi', label: 'stale, cached too long, failed' },
          { swatch: 'bg-neutral', label: 'deployed, never asked for' },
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
              A remote is two kinds of file. <Code>remoteEntry.js</Code> has a <Term>fixed name</Term>, because hosts
              point at it, and its content changes on every deploy: it is the remote’s table of contents. The chunks
              it lists have <Term>content-hashed names</Term>, so a name never changes meaning: new code gets a new
              name. Cache each kind by what its name promises. A fixed name must be checked every time; a hashed name
              can be kept forever. Get it backwards, and a browser holds a table of contents for files the server has
              already deleted.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="Entry cached long">
                the browser keeps an old entry, which names chunks by old hashes. After a deploy that deletes them:
                404, <Code>ChunkLoadError</Code>, nothing mounts, for every user with that copy.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Entry no-cache">
                the browser may store it but must ask the server before using it. With an ETag the answer is a tiny{' '}
                <Code>304</Code> when nothing changed; after a deploy, it is the new entry.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Hashed chunks, immutable">
                <Code>max-age=31536000, immutable</Code>: a chunk’s name changes with its content, so the cached copy is
                never wrong, and repeat visits fetch only what changed.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Stable chunk names, cached long">
                the entry is fresh but the chunk it names is the cached old one: the page silently runs old code, with
                no error to notice (quiz 3).
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="Why this bites micro-frontends harder">
            <p>
              A single app deploys its HTML, entry and chunks together, and its HTML is usually not cached, so a
              reload gets a matching set. With federation, the host’s page and the remote’s entry are different files
              from different teams with different headers, and the host has no say in how the remote is served. The
              remote can deploy at any minute, including while users have the page open: a tab that loaded the old
              entry and lazily asks for a chunk later hits the same 404 without any caching at all. Two habits cover
              both cases: keep the previous deploy’s chunks on the server for a while (upload new files, don’t wipe
              the bucket), and wrap remote loads in an error boundary that can retry or offer a reload. The{' '}
              <LessonLink course="web" slug="caching">
                caching lesson
              </LessonLink>{' '}
              explains the headers, and{' '}
              <LessonLink course="ship" slug="stale-clients">
                stale clients
              </LessonLink>{' '}
              the same problem for any app with open tabs.
            </p>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Serve remoteEntry.js (and mf-manifest.json) with no-cache or a max-age of seconds, never minutes or hours.',
                'Name chunks with [contenthash] and serve them with max-age=31536000, immutable.',
                'Never cache a file long whose name stays the same when its content changes.',
                'Keep the previous deploy’s chunks for at least as long as a page can stay open.',
                'Treat a failed remote load as expected: error boundary, retry, or a reload prompt.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Fixing the header doesn’t reach cached copies">
                A browser that stored the entry for an hour won’t ask again for an hour, whatever the server now says.
                Quiz 2 changes the header before the deploy and the page still breaks. If you shipped a long max-age,
                the safe way out is a new entry URL (or keeping old chunks) until the old copies expire.
              </Trap>
              <Trap title="It only breaks for some users">
                Fresh visitors and users whose copy expired get a matching set and see v2. Only users with a cached entry
                break, so the bug looks random and won’t reproduce in a new private window.
              </Trap>
              <Trap title="What the console shows">
                Real webpack 5 and <Code>@module-federation/enhanced</Code>, each app on its own port, opened in headless
                Edge with its real HTTP cache. The checker’s servers send <Code>no-store</Code> unless{' '}
                <Code>cache()</Code> sets a header, and they send no ETag, so <Code>no-cache</Code> here means a full
                download each time. A redeploy is <Code>write()</Code> and <Code>build('cart')</Code>; the build cleans{' '}
                <Code>dist</Code>, like a deploy that replaces the folder. A normal reload in Edge did not revalidate the
                cached entry: the server log had no request for it.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="The entry is no-cache, hashed chunks are cached for a year. After the redeploy, what does the reload fetch and show?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="The browser must ask for remoteEntry.js again, gets the new one, and it names the v2 chunk, a name the browser has never cached. The page shows v2."
              />
              <Quiz
                filename="predict.js"
                question="The entry was cached for an hour. Ops switch it to no-cache, then the team deploys. What does the open tab get on reload?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The browser already holds the entry with an hour to live, so it never asks and never sees the new header. The stale entry asks for the deleted chunk, as before."
              />
              <Quiz
                filename="predict.js"
                question="Would you approve this PR? It drops content hashes from chunk names. Entry no-cache, .js cached for a year. What shows after the deploy?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="No. The entry is fresh, but it names the same chunk file as before, which the browser holds for a year, so the page runs v1 with no error. Hashed names are what make long caching safe."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
