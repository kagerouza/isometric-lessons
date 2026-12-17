import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function VersionNegotiationLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="version-negotiation.js"
        steps={steps}
        outputTitle="browser"
        legend={[
          { swatch: 'bg-stack', label: 'in play now' },
          { swatch: 'bg-macro', label: 'a file or setting at rest' },
          { swatch: 'bg-micro', label: 'loaded, picked, shared once' },
          { swatch: 'bg-webapi', label: 'offered, or a requirement not met' },
          { swatch: 'bg-neutral', label: 'offered, never loaded' },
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
              Every app that shares a library puts its own version into the page’s <Term>share scope</Term> as an
              offer. When code imports the library, the runtime chooses among the offers. Four settings decide the
              choice: the <Code>version</Code> each side offers (read from the installed package.json unless you set
              it), the <Code>requiredVersion</Code> range each side accepts, whether the library is a{' '}
              <Code>singleton</Code>, and whether a miss is fatal (<Code>strictVersion</Code>).
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="Not a singleton">
                each app gets the highest offered version that fits its own range. Ranges that don’t overlap give two
                copies, one per app: fine for a utility, fatal for React.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="singleton">
                one version for the whole page: the highest offered, whoever offered it. Every app whose range it misses
                gets a warning in the console, and runs it anyway.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="strictVersion">
                turns that warning into an error for the app that sets it. The error is thrown when that app imports
                the library, so its code never runs.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="No requiredVersion">
                the build warns that it couldn’t find one (normally it comes from the app’s package.json dependencies),
                and at runtime any version is accepted, silently.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="Who should decide">
            <p>
              Under a singleton, the page runs the newest version any app ships. That means the newest remote quietly
              upgrades everybody else, including the host, the next time it deploys. The usual fix is to make one
              owner (normally the host) responsible for the versions of the singletons, give remotes wide ranges, and
              treat a remote that needs a new major as a coordinated release. A warning like the one above in
              production is a real incompatibility that happens to not have crashed yet.
            </p>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Keep requiredVersion: it comes from package.json by default, and without it no mismatch is ever reported.',
                'Treat a singleton version warning as a bug, not noise: one app is running code it was not built against.',
                'Under singleton, the highest offered version wins, from whichever app offered it.',
                'Use strictVersion only where a mismatch must stop that app; it turns the warning into a thrown error.',
                'Upgrade a shared singleton across host and remotes together, or have remotes accept the host’s range.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="The highest wins, not the host">
                Swapping the versions (host 2.1.0, cart 1.4.0) still loads 2.1.0, now from the host, and the warning
                names the cart instead. Nothing about being the host gives an app priority.
              </Trap>
              <Trap title="strictVersion belongs to the side that would break">
                In the sample, setting <Code>strictVersion</Code> on the cart changes nothing: 2.1.0 satisfies the
                cart’s range. Only the host’s requirement fails, so only the host’s flag can turn it into an error, as
                quiz 2 does.
              </Trap>
              <Trap title="Two copies is not always worse">
                Without <Code>singleton</Code>, quiz 1 loads both versions and each app gets the one it asked for. For a
                stateless library that is correct, at the price of the bytes. For React it brings back the{' '}
                <LessonLink course="mfe" slug="shared-singletons">
                  two-copies bug
                </LessonLink>
                .
              </Trap>
              <Trap title="What the console shows">
                The sample is built with real webpack 5 and <Code>@module-federation/enhanced</Code>, served on :3000
                (host) and :3001 (cart) and opened in headless Edge. <Code>greet</Code> is a two-file package written
                into each app’s own node_modules at a different version. The stray <Code>)</Code> at the end of the
                warning is in the runtime’s own message.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Same versions and ranges, but neither app marks greet as a singleton. Which version does each app get?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="Each gets the highest offered version that fits its own range: 1.4.0 for the host, 2.1.0 for the cart. No warning, and two copies of greet on the page."
              />
              <Quiz
                filename="predict.js"
                question="The host adds strictVersion: true. What does the page print?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The runtime still picks 2.1.0, and the host’s strict range rejects it, so the import throws. The host’s bootstrap never runs, and the cart is never mounted."
              />
              <Quiz
                filename="predict.js"
                question="Would you approve this PR? It removes requiredVersion from both configs so the console warning goes away."
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="No. The runtime warning is gone, but the host still runs greet 2.1.0, and now nothing reports it. Both builds warn instead. Fix the versions, not the message."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
