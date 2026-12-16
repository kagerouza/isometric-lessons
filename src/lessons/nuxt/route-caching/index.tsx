import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function RouteCachingLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="route-caching.js"
        steps={steps}
        outputTitle="nuxt"
        legend={[
          { swatch: 'bg-stack', label: 'request or render in play' },
          { swatch: 'bg-macro', label: 'a rule or cache entry at rest' },
          { swatch: 'bg-micro', label: 'served right, a render saved' },
          { swatch: 'bg-webapi', label: 'the wrong page for this visitor' },
          { swatch: 'bg-neutral', label: 'not used' },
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
              A <Term>cached route</Term> stores one response and hands it to every request that matches its{' '}
              <Term>cache key</Term> until <Code>maxAge</Code> runs out. By default the key is the path (with its query
              string), so everyone asking for <Code>/account</Code> shares one entry. Nitro also renders the cached page
              with a stripped copy of the request: only headers named in <Code>varies</Code> get through. A page that
              depends on who is asking either loses that information (everyone gets the guest page) or, if the key
              ignores the user while the cookie gets through, shows one user’s page to the next.
            </p>
            <KeyList>
              <KeyItem swatch="bg-micro" name="Public pages">
                the same for everyone (a price list, a blog post): cache them. One render serves thousands of requests.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Personal pages">
                built from a cookie or session: don’t give them a cache rule. Cached without <Code>varies</Code>, they
                render without the cookie.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="varies">
                <Code>{"varies: ['cookie']"}</Code> passes the header through and adds its hash to the key: one entry
                per distinct cookie.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="getKey">
                a custom key replaces the whole default key, path and <Code>varies</Code> headers included. Whatever it
                leaves out, users share.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Cache a route only if every visitor should get the same bytes for maxAge seconds.',
                'Leave pages that read cookies, sessions or auth headers uncached; cache the public data they fetch instead.',
                'If you must cache per user, list the header in varies and keep the default key.',
                'A custom getKey must include everything the response depends on: the user, the query, the language.',
                'Test caching with two different users in a row, never with one.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Works on my machine">
                With one person testing, a cached personal page looks fine: the first render was theirs. The bug only
                shows when a second user arrives within <Code>maxAge</Code>.
              </Trap>
              <Trap title="swr is the same cache">
                <Code>swr: 60</Code> becomes <Code>{'cache: { maxAge: 60, swr: true }'}</Code>: the same entry, served
                stale while it refreshes, so the same rules apply (and to a CDN in front of the server).{' '}
                <Code>{'cache: false'}</Code> on a path turns caching off under a broader <Code>/**</Code> rule.
              </Trap>
              <Trap title="What Nitro refuses to store">
                A response that sets a cookie or sends <Code>Cache-Control: private</Code> or <Code>no-store</Code> is not
                stored. That protects login responses, but don’t lean on it as your only guard.
              </Trap>
              <Trap title="What the console shows">
                The sample is built with real Nuxt 4.7 (production build), served by its Node server with Nitro’s
                default in-memory cache. <Code>run.js</Code> plays several users by sending a different{' '}
                <Code>Cookie</Code> header with each request and prints the page’s paragraph; <Code>server · render …</Code>{' '}
                lines show which requests really rendered. HTTP caching in general is in the Web course’s{' '}
                <LessonLink course="web" slug="caching">caching lesson</LessonLink>.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this cache? Ana calls /api/me, then Ben. What does each get?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. varies lets the cookie through, so Ana’s request renders with user=ana, but getKey replaces the key with the constant 'me', which drops the cookie from it. Ben’s request hits Ana’s entry and gets her data. Remove getKey (or include the user in it)."
              />
              <Quiz
                filename="predict.js"
                question="A cached handler counts how often it runs. What do the three requests print?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The default key includes the full URL with its query, so id=1 runs once and the repeat is served from the cache (runs still 1). id=2 is a new key and runs the handler again."
              />
              <Quiz
                filename="predict.js"
                question="A cached handler reads the cookie, with no varies. What do Ana and Ben get?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="The cached handler only sees headers listed in varies, so getCookie finds nothing: it runs once for undefined, and both get nobody from the one entry."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
