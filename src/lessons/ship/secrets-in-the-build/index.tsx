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

export default function SecretsInTheBuildLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="secrets-in-the-build.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'the build step at work' },
          { swatch: 'bg-macro', label: 'a value that stays on the server' },
          { swatch: 'bg-micro', label: 'safe to ship' },
          { swatch: 'bg-webapi', label: 'a secret in the bundle / an error' },
          { swatch: 'bg-neutral', label: 'a rule doing nothing' },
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
              Browser code has no environment. When it says <Code>process.env.API_KEY</Code> or{' '}
              <Code>import.meta.env.VITE_URL</Code>, the bundler <Term>replaces the expression with its value at build
              time</Term>, and the value becomes part of a file you serve to anyone who asks. A build can’t tell a
              public setting from a secret: it copies whatever you told it to. So the question for every value the
              browser code reads is not “is it hidden?” but “is it fine on our homepage?”.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="Build time">
                <Code>define</Code> (esbuild, Vite, webpack’s DefinePlugin) swaps text for values while building. Change
                the variable later and the shipped bundle still has the old one.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="The usual leak">
                the browser throws “process is not defined”, and the quick fix defines every variable, or{' '}
                <Code>process.env</Code> as one object, which ships values the code never even reads.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Public by prefix">
                Vite exposes only <Code>VITE_</Code> variables, Next.js only <Code>NEXT_PUBLIC_</Code>. The prefix
                doesn’t make a value safe: it declares it public.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="The fix">
                a secret is used where it lives: the browser calls your own server, and the server adds the key when it
                calls the other service.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Every value browser code reads ends up in the bundle. Only give it values you would print on the homepage.',
                'Never define process.env as a whole object, and never loop over the environment to define every variable.',
                'Name public variables with the framework prefix (VITE_, NEXT_PUBLIC_) and keep secrets without it.',
                'Call third-party APIs that need a secret from your server, not from the browser.',
                'After a build, search the output for known secret patterns (sk_live_, -----BEGIN, password=) in CI, and fail the build if one is found.',
                'If a secret has shipped, rotate it. Removing it from the next build does not remove it from caches, CDNs or anyone’s copy.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Minifying is not hiding">
                Minifiers rename variables, not string values: the key stays as plain text. Obfuscators only slow a
                reader down; the browser still needs the real value to send it.
              </Trap>
              <Trap title="Source maps ship the source">
                A public <Code>.map</Code> file usually contains every original file in <Code>sourcesContent</Code>,
                comments included. Upload maps to your error tracker instead of serving them, or check what is in them.
              </Trap>
              <Trap title="Shared config modules">
                One <Code>config.js</Code> for server and client looks tidy, but bundlers keep a whole object literal when
                any property is used, so the server half comes along (quiz 2). Split server and client config into
                separate files.
              </Trap>
              <Trap title="What the console shows">
                The builds are real esbuild and Vite runs. The build machine’s environment is an object in the sample
                instead of <Code>process.env</Code>, and the “browser” is a Node <Code>vm</Code> context that has{' '}
                <Code>fetch</Code> and nothing else. See also{' '}
                <LessonLink course="sec" slug="secrets">
                  Secrets
                </LessonLink>{' '}
                in the Security course for secrets in code and logs.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.mjs"
                question="Would you approve this pull request? It says only VITE_ variables reach the browser, so the payment key is safe. What does the real Vite build contain?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. Vite exposes exactly the VITE_ variables, and the secret was given that prefix so the code could read it. The prefix means public. DB_PASSWORD stayed out only because it has no prefix. The key has to move to the server."
              />
              <Quiz
                filename="predict.js"
                question="The client imports one shared config object and only reads apiUrl. Is the database password in the bundle?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Yes. Tree shaking drops unused exports, not unused properties of an object that is used. The whole literal ships. Keep server settings in a module the client never imports."
              />
              <Quiz
                filename="predict.js"
                question="A test key is set only outside production. The build defines NODE_ENV as production. Is the test key in the bundle?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="No. After define, the condition is 'production' !== 'production', always false, so the minifier removes the branch with the key in it. This is why NODE_ENV checks are safe for dev-only code, but only when the build defines NODE_ENV and minifies."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
