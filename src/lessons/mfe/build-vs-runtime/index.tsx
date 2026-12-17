import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function BuildVsRuntimeLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="build-vs-runtime.js"
        steps={steps}
        outputTitle="browser"
        legend={[
          { swatch: 'bg-stack', label: 'in play now' },
          { swatch: 'bg-macro', label: 'a file or setting at rest' },
          { swatch: 'bg-micro', label: 'built, loaded, shown' },
          { swatch: 'bg-webapi', label: 'crossing between apps, or stale' },
          { swatch: 'bg-neutral', label: 'built, never loaded' },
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
              Code from another team can reach your page in two ways. A <Term>package</Term> (an npm package, a
              workspace folder, a relative import) is joined at <Term>build time</Term>: your bundler copies its code
              into your output, and that copy stays the same until you build again. A <Term>federated remote</Term> is
              joined at <Term>runtime</Term>: your build holds only an address, and the browser fetches whatever that
              address serves each time the page loads.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="Build time">
                the package’s code is inside your <Code>main.js</Code>. A new version reaches users only when every app
                that uses it updates and rebuilds. What you tested is exactly what ships.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Runtime">
                the remote’s code is on its own server. When its team deploys, every page that loads it gets the new
                version on its next load, with no build on your side.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Who controls the release">
                with a package, the consumer decides when to take a new version. With a remote, the producer decides,
                for everyone at once.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="Choosing between them">
            <p>
              Neither is better; they put the release decision in different hands. A design system, a date library or a
              set of helpers suits a package: consumers want to choose when to upgrade, and a broken release should not
              reach a page nobody rebuilt. A part of the page that one team owns end to end, like a header, a checkout
              or a search box, suits a remote: that team wants to ship a fix today without asking five other teams to
              rebuild. The price of a remote is that nothing checks the join before users see it, so the contract
              between host and remote has to be kept by hand, and a bad remote deploy reaches every page at once.
            </p>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Use a package when consumers should choose when to upgrade; use a remote when the owner should ship on its own.',
                'A package fix reaches users only after every app that bundles it rebuilds and deploys.',
                'A remote deploy reaches every page on its next load: test it against the hosts that use it before shipping.',
                'Don’t import a remote team’s source by path: you freeze their code into your build and they lose their deploys.',
                'Code both apps bundle exists twice on the page, possibly at two versions.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Two copies of the same package">
                If the host and a remote both bundle a package, the page holds two copies, and after one side rebuilds
                they can differ, as quiz 1 shows. For code with state, like React, two copies break things;
                federation’s <Code>shared</Code> option fixes that, in the{' '}
                <LessonLink course="mfe" slug="shared-singletons">
                  next lessons
                </LessonLink>
                .
              </Trap>
              <Trap title="A host rebuild does not refresh a remote">
                Rebuilding the host takes the newest package code, but the remote still serves whatever its own dist
                holds. Quiz 2 rebuilds the host after the header’s source changed: the page still says header v1.
              </Trap>
              <Trap title="Browser caches can delay a remote too">
                The sample serves every file with <Code>Cache-Control: no-store</Code>. On a real server, a cached{' '}
                <Code>remoteEntry.js</Code> can keep the old version alive for a while; the{' '}
                <LessonLink course="mfe" slug="deploys-and-caching">
                  deploys and caching lesson
                </LessonLink>{' '}
                covers that.
              </Trap>
              <Trap title="What the console shows">
                The sample is built with real webpack 5 and <Code>@module-federation/enhanced</Code>, served on :3000
                (host) and :3001 (header) and opened in headless Edge. <Code>write()</Code> edits a file of the listing
                and <Code>build()</Code> rebuilds one app in place, which is what a deploy does; <Code>page.reload()</Code>{' '}
                is a user loading the page again.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="The header now imports pkg/footer.js too. The package changes to v2 and only the header rebuilds. What does the page show?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="The header’s new build copied footer v2 into its chunk; the host’s main.js still holds footer v1. One page, two copies of one package, at two versions."
              />
              <Quiz
                filename="predict.js"
                question="Both sources change to v2, but this time only the host rebuilds. What does the page show?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The host build takes the package’s new code, so the footer is v2. The header is served from the header’s own dist, which nobody rebuilt, so it stays v1."
              />
              <Quiz
                filename="predict.js"
                question="Would you approve this PR? The host imports Header.js from the header’s source folder instead of the remote. What happens when the header team deploys?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="No. Importing by path turns the remote into a package: the header is frozen into the host’s build, so the header team’s deploy changes nothing until the host rebuilds. They lost the reason to be a remote."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
