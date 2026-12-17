import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function DynamicRemotesLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="dynamic-remotes.js"
        steps={steps}
        outputTitle="browser"
        legend={[
          { swatch: 'bg-stack', label: 'in play now' },
          { swatch: 'bg-macro', label: 'a file or setting at rest' },
          { swatch: 'bg-micro', label: 'loaded, ran, shown' },
          { swatch: 'bg-webapi', label: 'crossing between the apps' },
          { swatch: 'bg-neutral', label: 'built, not used here' },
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
              A static <Code>remotes</Code> entry writes the remote’s URL into the host’s build. That ties the build to
              one environment: staging, prod and every preview would each need a host build of their own. With{' '}
              <Term>dynamic remotes</Term> the build holds only the federation runtime. When the page starts, it reads a{' '}
              <Term>manifest</Term> (here a JSON file the deploy writes next to the host’s files), registers what it
              lists, and loads modules by name. Build once, then choose the remotes per environment.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="The manifest">
                a list of <Code>{'{ name, entry }'}</Code>. It is configuration, not code: each environment’s deploy
                writes its own, and changing it needs no build.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="registerRemotes">
                fills the runtime’s table of remotes, the same table a static config fills. It fetches nothing.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="loadRemote('cart/Cart')">
                looks the name up, fetches the entry and the chunk, and resolves to the module (or rejects if it can’t).
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="The address is data">
                no URL in <Code>main.js</Code>. Moving the cart to a new server, or promoting beta to prod, is a change to
                one JSON file.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="Where the manifest comes from">
            <p>
              The sample serves it from the host’s own origin, so it needs no CORS and changes with the host’s deploy. Teams
              also keep it in a small service that answers per user, which is how canaries and per-customer remotes work:
              10% of users get <Code>entry</Code> pointing at the new build. Whatever serves it, keep its caching short,
              for the same reason as <Code>remoteEntry.js</Code> in the{' '}
              <LessonLink course="mfe" slug="deploys-and-caching">
                deploys and caching
              </LessonLink>{' '}
              lesson: a cached manifest keeps pointing at the old build. And since <Code>loadRemote</Code> is a promise,
              a remote that is missing or down is a rejection you can catch, which is the subject of the{' '}
              <LessonLink course="mfe" slug="remote-down">
                next lesson
              </LessonLink>
              .
            </p>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Build the host once and pick remotes per environment from a manifest, not from build-time config.',
                'Fetch the manifest at runtime; importing it into the bundle bakes the addresses in again.',
                'Register every remote before the first loadRemote; to change one later, pass { force: true } and expect a warning.',
                'Load by name (cart/Cart) in code; keep URLs only in the manifest.',
                'Give the manifest short caching and treat a failed loadRemote as a normal outcome to handle.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Registering twice is silent">
                A second <Code>registerRemotes</Code> for a name that is already there does nothing unless you pass{' '}
                <Code>{'{ force: true }'}</Code>: no error, no warning (quiz 1). With <Code>force</Code> it replaces the
                entry and warns that overriding it may cause unexpected errors.
              </Trap>
              <Trap title="A relative entry resolves against the page">
                An <Code>entry</Code> that doesn’t start with <Code>http</Code> is resolved against the page’s origin, not
                against the manifest’s. Write full URLs in a manifest that another server hosts.
              </Trap>
              <Trap title="What the console shows">
                Every app is built with real webpack 5 and <Code>@module-federation/enhanced</Code>, served by a small static
                server and opened in headless Edge. <Code>write('host/dist/remotes.json', …)</Code> in the driver stands for
                the deploy step: it puts a file next to the host’s built files and rebuilds nothing.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="The host registers cart twice: first prod, then beta. Which build does the page show?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="The first registration wins. Without { force: true }, registerRemotes skips a name it already knows, and says nothing about it, so the beta URL is never used."
              />
              <Quiz
                filename="predict.js"
                question="The manifest calls the remote basket, but the code loads cart/Cart. What happens?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="loadRemote finds no remote named cart, so it rejects with RUNTIME-004 before any request goes to :3001. The name in the code and the name in the manifest are the contract."
              />
              <Quiz
                filename="predict.js"
                question="Would you approve this PR? It imports remotes.json instead of fetching it. What does prod show?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="No. import copies the JSON into the bundle when the host is built, so the beta address from the source file ships everywhere and the prod manifest the deploy writes is never read. One request saved, environments lost."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
