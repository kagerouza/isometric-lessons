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

export default function OneBuildManyEnvsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="one-build-many-envs.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'the build or deploy step at work' },
          { swatch: 'bg-macro', label: 'source, settings, a built file at rest' },
          { swatch: 'bg-micro', label: 'tested file, right API' },
          { swatch: 'bg-webapi', label: 'a baked-in URL / the wrong API' },
          { swatch: 'bg-neutral', label: 'a build nobody ships' },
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
              A build turns source into files, and anything it reads becomes part of those files. If the API URL goes
              in at build time, there is <Term>one artifact per environment</Term>, and you have to pick between two
              bad releases: rebuild for production and ship files nobody tested, or promote the tested files and ship
              staging’s URL. Keep settings out of the build instead. Then one artifact, with one hash, moves from
              staging to production unchanged, and each environment tells it where things are when it starts.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="Baked in">
                <Code>define</Code>, <Code>import.meta.env</Code> and <Code>process.env.X</Code> in browser code are
                replaced while building. The value is a string literal in the bundle from then on.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Build once">
                the pipeline builds one artifact (a bundle, a container image), records its hash, and every later
                stage deploys that same hash.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Run-time config">
                the server sends settings with the page: a small <Code>/config.js</Code> that sets{' '}
                <Code>window.__CONFIG__</Code>, a <Code>config.json</Code> the app fetches first, or values in the
                HTML. On the server, it is the environment the process starts with.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Promotion">
                moving an artifact to the next environment is a deploy of the same hash with different config, never a
                new build.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Build once per commit. Tag the artifact with its hash and deploy that tag to every environment.',
                'Keep URLs, feature switches and tenant names out of the build; load them at start or page load.',
                'Run-time config for the browser is public. Put only values you would print on the homepage in it.',
                'Check the config when the app starts and fail loudly if a value is missing (quiz 2).',
                'Make the deployed hash visible (a header, /version) so you can prove production runs what staging tested.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="“Build once” with build-time values">
                Building once in CI does not help if CI defines the URL: every environment then gets CI’s value, and
                staging tests against production (quiz 1).
              </Trap>
              <Trap title="Caching the config">
                <Code>/config.js</Code> must not be cached like the hashed bundle, or a settings change waits for every
                cache to expire. Serve it with a short or no-cache policy (see{' '}
                <LessonLink course="web" slug="caching">
                  Caching
                </LessonLink>
                ).
              </Trap>
              <Trap title="What stays build-time">
                Dead-code removal needs the value at build time: a run-time <Code>debug</Code> flag keeps the debug
                code in the bundle (quiz 3). That is fine for features; it is not fine for secrets or admin-only code.
              </Trap>
              <Trap title="What the console shows">
                The builds and hashes are real esbuild output. The browser is a Node <Code>vm</Code> context with{' '}
                <Code>fetch</Code> and <Code>window</Code>, and the object passed as <Code>window.__CONFIG__</Code>{' '}
                stands in for what each server’s <Code>/config.js</Code> would set. Secrets never belong in either kind
                of config; see{' '}
                <LessonLink course="ship" slug="secrets-in-the-build">
                  Secrets baked into the build
                </LessonLink>
                .
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this pipeline change? It builds once in CI and deploys the same files to staging and production. CI has the production settings. Where does QA's test order go?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. Building once is right, but the URL is still defined at build time, so staging runs with production's API and QA's test orders are real orders. Take the URL out of the build and serve it per environment."
              />
              <Quiz
                filename="predict.js"
                question="The bundle reads window.__CONFIG__, but the new production server forgot to serve /config.js. What happens when the page runs?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The bundle crashes on the first read: __CONFIG__ is undefined. Run-time config moves the failure from the build to the page, so check it when the app starts, show a clear error, and add /config.js to the deploy's smoke test."
              />
              <Quiz
                filename="predict.js"
                question="A debug panel behind a build-time flag set to false, and the same panel behind a run-time flag. Is the panel's code in each bundle?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="With the build-time constant, the minifier sees if (false) and drops the branch. With the run-time flag it cannot know the value, so the code ships and only the check hides it. Use build time for code that must not ship, run time for settings."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
