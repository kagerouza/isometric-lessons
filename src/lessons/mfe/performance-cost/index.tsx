import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function PerformanceCostLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="performance-cost.js"
        steps={steps}
        outputTitle="browser"
        legend={[
          { swatch: 'bg-stack', label: 'in play now' },
          { swatch: 'bg-macro', label: 'a file or setting at rest' },
          { swatch: 'bg-micro', label: 'loaded, shared once' },
          { swatch: 'bg-webapi', label: 'duplicated, a round trip that waits' },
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
              A single build knows every module on the page: it bundles each library once and can put everything the
              first screen needs into files the HTML names directly. A federated page gives that up in two ways. Each
              build is complete on its own, so libraries are <Term>duplicated</Term> unless both sides agree to share
              them. And the host can’t know a remote’s file names until it has read the remote’s entry, so loading
              becomes a <Term>waterfall</Term>: each step waits for the one before. Both costs are invisible on a fast
              laptop and plain on a phone.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="Duplicated libraries">
                no <Code>shared</Code>: every remote ships its own React (here two chunks of ~650 KB unminified). The
                page works if the copies never meet, but it pays for each one.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Shared">
                both sides list the package under <Code>shared</Code>, and the runtime loads one copy for the page. The
                key matches the import exactly: <Code>react-dom/client</Code> is not <Code>react-dom</Code>.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="The waterfall">
                HTML → <Code>main.js</Code> → <Code>remoteEntry.js</Code> (beside the host’s own chunk) → the exposed
                chunk → its shared dependencies. Each arrow is a full round trip on the user’s network.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="The runtime, per build">
                the federation runtime sits in the host’s <Code>main.js</Code> and again in every{' '}
                <Code>remoteEntry.js</Code>: about 206 KB each here, unminified.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="Making it cheaper">
            <p>
              Share the big framework packages, and share them by the names your code imports (quiz 3 is the classic
              miss). Keep the list short: each shared package becomes its own request and a version check, so sharing a
              small helper costs more than copying it. Cut the waterfall by starting the entry early: a{' '}
              <Code>&lt;link rel="preload" as="script"&gt;</Code> for each <Code>remoteEntry.js</Code> in the host’s
              HTML lets the browser fetch it in parallel with <Code>main.js</Code>, and the federation runtime has a{' '}
              <Code>preloadRemote</Code> API for remotes the next screen will need. Load remotes the first screen
              doesn’t show lazily, after it paints. Then measure in production builds: the{' '}
              <LessonLink course="web" slug="web-vitals">
                Web Vitals lesson
              </LessonLink>{' '}
              shows what to watch, and{' '}
              <LessonLink course="mfe" slug="shared-singletons">
                Two copies of React
              </LessonLink>{' '}
              shows the copies meeting, which is worse than the bytes.
            </p>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Share the framework (react, react-dom/client, a router) on both sides; copy small helpers instead.',
                'Match shared keys to the exact import paths your code uses, subpaths included.',
                'Count requests and bytes for the whole page, not per app: each team’s build looks small alone.',
                'Preload remoteEntry.js for remotes on the first screen; lazy-load the rest after it paints.',
                'Budget the runtime: every remote adds an entry file with its own copy of it.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Sharing must be declared on both sides">
                The host alone listing React under <Code>shared</Code> changes nothing for a remote that bundled its
                own: quiz 2 still loads two copies. Sharing is a negotiation, and a remote that doesn’t take part keeps
                its copy.
              </Trap>
              <Trap title="Sharing adds requests">
                With React shared, the page loaded React and ReactDOM as two chunks of their own, two more requests, and
                the runtime can only ask for them once it has read the entries. The bytes drop by a third; the round
                trips don’t.
              </Trap>
              <Trap title="What the console shows">
                Real webpack 5 and <Code>@module-federation/enhanced</Code>, built without minifying (the checker’s
                default, so code stays readable). Minified, the federated header page from the When not to split lesson
                still came to about 180 KB, against well under 1 KB for the same code in one build. <Code>run.js</Code> fetches every file the page asked
                for again and adds up its length; a copy of React is a file containing{' '}
                <Code>react.production</Code>. Request order is the order the servers saw; the timings that show
                which requests ran in parallel were read from the page while the lesson was written.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Both sides now share react and react-dom/client. How many copies of React load, and how many KB?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="One copy: the runtime picks a single provider for each shared package and both apps use it. The page drops from 1714 KB to 1074 KB, one ReactDOM fewer."
              />
              <Quiz
                filename="predict.js"
                question="Only the host lists shared. The reviews config is unchanged. How many copies of React load?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Two. The reviews build never asked the runtime for React; it uses the copy bundled into its own chunk. Sharing only works between apps that both declare it."
              />
              <Quiz
                filename="predict.js"
                question="Would you approve this PR? Both sides share react and react-dom. What does the page load?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="No. The code imports react-dom/client, and a shared key matches only that exact request (or a key ending in /). React is shared, but each side still bundles its own ReactDOM client: 1697 KB, almost nothing saved."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
