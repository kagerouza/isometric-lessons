import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function WhenNotToSplitLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="when-not-to-split.js"
        steps={steps}
        outputTitle="browser"
        legend={[
          { swatch: 'bg-stack', label: 'in play now' },
          { swatch: 'bg-macro', label: 'a file or setting at rest' },
          { swatch: 'bg-micro', label: 'loaded, the cheap way' },
          { swatch: 'bg-webapi', label: 'crossing apps, extra cost, failed' },
          { swatch: 'bg-neutral', label: 'not used here' },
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
              Micro-frontends move a boundary from <Term>build time</Term> to <Term>runtime</Term>. Everything a single
              build checked for free, that an import exists, that one copy of a library is used, that files deployed
              together match, becomes something the browser finds out on each visit. What you get back is one thing:
              a team can release its part of the page without anyone else building or deploying. That is worth a lot
              when many teams share one page and wait on each other. When one team owns the page, it is worth nothing,
              and you still pay every cost.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="Federated (this sample)">
                5 requests, 422845 bytes unminified (about 180 KB minified) for one h1; two builds, two deploys, two
                servers; a remote outage or a renamed export breaks the page in users’ browsers.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="One build">
                2 requests, 325 bytes; one build, one deploy; a renamed export fails the build, and the old version
                keeps serving.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Monorepo or packages">
                teams keep separate folders, owners and tests, but the page is built once. A shared package versioned
                on npm sits in between: separate releases, joined at build time.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="What only federation gives">
                the header team ships at 3 pm and the live page has it at 3 pm, with no host build (quiz 1). Ask
                whether anyone actually needs that.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="Questions before you split">
            <p>
              Do several teams ship to the same page, and does waiting for one shared release hurt them today? Can each
              part own a whole area (a route, a widget with a tiny contract) rather than pieces that must change
              together? Will someone own the shared things that now need owning: the host, the shared library
              versions, the CSS rules, the cache headers, the error boundaries? If the honest answers are no, organise
              the code instead: a monorepo with folders per team, code owners and per-folder tests gets most of the
              independence in a review process, without moving any failures into the browser. You can always split
              later along lines that turned out to be real; merging remotes back is harder. The{' '}
              <LessonLink course="mfe" slug="what-is-a-microfrontend">
                first lesson
              </LessonLink>{' '}
              shows the gain; the rest of this track shows the bill.
            </p>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Split by team, not by code: one remote per team that releases on its own schedule.',
                'If one team owns the page, keep one build: folders, packages or a monorepo.',
                'Count the whole cost: requests, bytes, builds, servers, and failures that move to runtime.',
                'Prefer fewer, larger remotes with small contracts over many small ones.',
                'Write down who owns the host, the shared versions and the contracts before the first remote ships.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Federation is not a code-sharing tool">
                Exposing a helper or a design-system button as a remote to “share code” makes every page depend on
                another server at runtime. Share code with packages; federate parts of the product that a team owns.
              </Trap>
              <Trap title="Independent deploys can still be coupled">
                If the host must change whenever a remote does, because the contract moves or the versions must match,
                the teams are not independent: they now release together over the network instead of in one build.
              </Trap>
              <Trap title="What the console shows">
                Real webpack 5 and <Code>@module-federation/enhanced</Code>, built without minifying (the checker’s
                default); host on :3000, header on :3001, mono on :3002, opened in headless Edge. <Code>mono</Code> is a
                plain webpack build with no plugin that imports the header’s file by path, as a monorepo would.
                Bytes are counted by fetching every file the page asked for again. <Code>stop('header')</Code> closes
                the header’s server, as an outage would.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="The header team deploys v2. Nobody rebuilds host or mono. What does each page show?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="The host loads the header at runtime, so it shows v2 at once. mono copied the header into its own build and shows the old one until mono rebuilds and redeploys. This is the one thing the split buys."
              />
              <Quiz
                filename="predict.js"
                question="The header team renames mount to render and deploys. mono rebuilds too. What happens to each page?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="One build catches the broken contract at build time: mono’s build fails and its last good version keeps serving. The federated host can’t know until the browser runs it, so its users get the error."
              />
              <Quiz
                filename="predict.js"
                question="Would you approve this PR? One team owns the whole shop; the PR moves the header into a remote for speed."
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="No. The federated page makes 5 requests and 422845 bytes against 2 and 325 for the same header in one build, and adds a server that can take the page down. With one team there is no release to unblock."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
