import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function WhatIsAMicrofrontendLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="what-is-a-microfrontend.js"
        steps={steps}
        outputTitle="browser"
        legend={[
          { swatch: 'bg-stack', label: 'in play now' },
          { swatch: 'bg-macro', label: 'a file or setting at rest' },
          { swatch: 'bg-micro', label: 'loaded, ran, shown' },
          { swatch: 'bg-webapi', label: 'crossing between the apps' },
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
              A <Term>micro-frontend</Term> is a piece of a page that another team builds and deploys on its own
              schedule. The page you open is still one document in one tab, but its code comes from several builds on
              several servers, and it is joined in the browser at runtime. With <Term>Module Federation</Term>, the
              team that owns the page builds the <Term>host</Term>, and each other team builds a <Term>remote</Term>{' '}
              that publishes one more file, <Code>remoteEntry.js</Code>, listing the modules it lets others load.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="Host">
                owns the page and the URL. Its config names each remote and where its entry file lives; its code
                imports remote modules as if they were packages.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Remote">
                a normal app with one more output: <Code>remoteEntry.js</Code> and a chunk per exposed module. Only what
                it lists under <Code>exposes</Code> can be loaded from outside.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Joined at runtime">
                the host’s build contains no remote code, only an address. The browser fetches the remote’s files when
                the page runs, so the remote can redeploy without the host rebuilding.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="A contract">
                what crosses between teams is an interface: here <Code>mount(el)</Code>. Keep it small and stable, the
                way you would a public API.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="Why teams do it, and what it costs">
            <p>
              The gain is independence: a team can test, release and roll back its part of a big page without waiting
              for anyone, which matters when many teams work on one product. The price is everything one build used to
              guarantee: a missing module now fails in the browser instead of at build time, two copies of a library
              can load, styles can collide, and a deploy can break a page that is already open. The rest of this course
              takes those one at a time, and the last lesson asks when the split is worth it at all.
            </p>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Split by team ownership, not by component size: a remote is a unit one team releases.',
                'Point remotes at remoteEntry.js, never at the remote’s own page bundle.',
                'Expose a small, stable interface (mount, a component) and treat changing it as a breaking release.',
                'Keep the host’s entry to import(\'./bootstrap\'), so remotes can load before the app starts.',
                'Assume a remote can be missing at runtime: errors that a single build would catch now reach users.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="It still type-checks and builds">
                <Code>import … from 'header/Footer'</Code> builds fine even if the header team exposes no Footer: webpack
                treats the remote as unknown. The mistake shows up in the browser, as quiz 2 shows.
              </Trap>
              <Trap title="An iframe is not the same thing">
                An iframe also embeds another team’s page, with full isolation, but it is a separate document: no shared
                layout, styles or state, and its own load. Federation puts the code into one document. The{' '}
                <LessonLink course="web" slug="shadow-dom">
                  Shadow DOM lesson
                </LessonLink>{' '}
                shows a middle ground for styles.
              </Trap>
              <Trap title="What the console shows">
                The sample is built with real webpack 5 and <Code>@module-federation/enhanced</Code>, each app served by
                a small static server (host on :3000, header on :3001) and opened in headless Edge. Lines marked{' '}
                <Code>browser · </Code> come from the page; the rest is printed by <Code>run.js</Code>, the driver that
                lists the built files, opens the page and reads which server each request reached.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="The header team’s own index.js logs a line. Does it print when the host page loads?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. The host loads remoteEntry.js and the chunk for ./Header, nothing else. index.js is the header team’s own page; it only runs when someone opens localhost:3001."
              />
              <Quiz
                filename="predict.js"
                question="The host imports header/Footer, which the header team never exposed. Does the build fail?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Both builds succeed: the host cannot know what the remote exposes. The error comes at runtime, in the browser, when the container is asked for a module it doesn’t list."
              />
              <Quiz
                filename="predict.js"
                question="Would you approve this PR? The host now points at the header’s main.js. What happens?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="No. main.js is the header’s own page: it runs (and logs), but it isn’t a federation container, so the runtime finds no exports and the header never mounts. Remotes must point at remoteEntry.js."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
