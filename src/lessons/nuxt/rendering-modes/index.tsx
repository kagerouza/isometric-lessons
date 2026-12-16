import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function RenderingModesLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="rendering-modes.js"
        steps={steps}
        outputTitle="nuxt"
        legend={[
          { swatch: 'bg-stack', label: 'the request or rule in play' },
          { swatch: 'bg-macro', label: 'a rule or copy at rest' },
          { swatch: 'bg-micro', label: 'served as the rule says' },
          { swatch: 'bg-webapi', label: 'rendered again, or an empty shell' },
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
              A Nuxt page is a Vue component; <Term>when and where</Term> it becomes HTML is a separate decision, made
              per route in <Code>routeRules</Code>. The same <Code>[name].vue</Code> in this sample is rendered four
              ways. The question for each route is: who sees this page, and how often does it change?
            </p>
            <KeyList>
              <KeyItem swatch="bg-micro" name="No rule: SSR">
                the server renders on every request. Right for pages that differ per user or per second; you pay for
                each render.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="prerender: true">
                rendered once by the build, served as a file. The same HTML for everyone until the next deploy.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="swr / isr">
                rendered on the first request, cached, and refreshed in the background when stale (
                <Code>swr: 60</Code> = 60 seconds).
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="ssr: false">
                the server sends an empty shell; the browser renders. No server work, no content without JavaScript.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Never prerender or cache a page that reads cookies, headers or the user: everyone gets the copy made for whoever came first (or for nobody).',
                'Prerender pages that are the same for everyone and change on deploy: docs, marketing, blog posts.',
                'Use swr or isr for public pages that change during the day and can be a little stale.',
                'Keep ssr: false for pages behind a login where SEO and first paint don’t matter.',
                'A pattern like /blog/** only prerenders pages the build can find by following links; list the rest in nitro.prerender.routes.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="A cached page is one user’s page">
                With <Code>swr</Code> the first visitor’s render is what the next visitors get. If that render read a
                cookie, the next visitors see someone else’s name. The{' '}
                <LessonLink course="web" slug="caching">
                  Web caching lesson
                </LessonLink>{' '}
                covers the same mistake with CDNs.
              </Trap>
              <Trap title="ssr: false is invisible to crawlers">
                The HTML has no content, so link previews and crawlers that don’t run JavaScript see an empty page. The
                browser also shows nothing until the bundle has loaded and run.
              </Trap>
              <Trap title="The cache here is in memory">
                The swr cache in this sample lives in the server process. With several servers or a serverless host,
                each instance has its own copy unless you configure Nitro’s storage (Redis, a KV store) or let the CDN
                cache it.
              </Trap>
              <Trap title="What the console shows">
                The sample is built with real Nuxt 4.7 (production build) and served by Node. <Code>build · prerender</Code>{' '}
                is a page the build rendered; its render line printed during the build and isn’t shown.{' '}
                <Code>server · </Code> lines are renders at request time, so a missing line means nothing was rendered.
                The rest is printed by <Code>run.js</Code>, the driver; the last part opens <Code>/app</Code> in headless
                Edge.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve prerendering /account? What does Ana see when she sends her cookie?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. The build rendered /account once, with no cookie, so the file says Hi, guest. Every user gets that file, whatever cookie they send. Leave per-user pages to SSR."
              />
              <Quiz
                filename="predict.js"
                question="Three requests to /feed with swr: 60. How many times does the page render?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Once. The first request renders and caches the HTML; the next two, within 60 seconds, are served from the cache."
              />
              <Quiz
                filename="predict.js"
                question="/blog/** has prerender: true, but nothing links to /blog/hello. What happens on the request?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="The build only prerenders pages it finds by crawling links, and none points to /blog/hello, so there is no file. The server renders it on request instead: you get a 200 and a render line, not a static file."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
