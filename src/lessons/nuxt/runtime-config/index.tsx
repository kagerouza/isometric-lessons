import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function RuntimeConfigLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="runtime-config.js"
        steps={steps}
        outputTitle="nuxt"
        legend={[
          { swatch: 'bg-stack', label: 'read now' },
          { swatch: 'bg-macro', label: 'config or env at rest' },
          { swatch: 'bg-micro', label: 'read where it belongs' },
          { swatch: 'bg-webapi', label: 'baked in at build, or leaking' },
          { swatch: 'bg-neutral', label: 'undefined, not there' },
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
              <Code>runtimeConfig</Code> in nuxt.config.ts declares every setting with a default. When the built server
              starts, environment variables named after the keys (<Code>NUXT_</Code> + the key in SNAKE_CASE, with{' '}
              <Code>PUBLIC_</Code> for public ones) replace the defaults, so one build runs anywhere. Private keys exist
              only in the server process; the <Term>public</Term> part is written into every page’s HTML so the browser
              can read it.
            </p>
            <KeyList>
              <KeyItem swatch="bg-micro" name="Private key">
                <Code>apiSecret</Code>, set by <Code>NUXT_API_SECRET</Code>: readable in server routes and in setup
                while it runs on the server; <Code>undefined</Code> in the browser.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Public key">
                <Code>public.shop</Code>, set by <Code>NUXT_PUBLIC_SHOP</Code>: readable everywhere, and visible to
                anyone who views the page source.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="process.env in nuxt.config">
                read once while the config loads, during the build. Changing that variable at start-up does nothing.
              </KeyItem>
              <KeyItem swatch="bg-neutral" name="Undeclared key">
                <Code>NUXT_DEBUG</Code> with no <Code>debug</Code> key in the config is ignored.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Declare every key in runtimeConfig with a default; the environment can only override keys that exist.',
                'Put a value under public only if you would print it on the page; never a secret key.',
                'Set values with NUXT_… variables at start-up, not with process.env inside nuxt.config.ts.',
                'Name the variable after the key exactly: apiSecret is NUXT_API_SECRET, stripe.secretKey is NUXT_STRIPE_SECRET_KEY.',
                'Code that needs a secret runs in server/ (an API route), and the page calls that route.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="A secret under public">
                It works at once (the browser can read it), which is exactly the problem: it is in every page’s HTML. Keys
                meant for browsers (a publishable key) are fine there; secret keys never are. See the{' '}
                <LessonLink course="sec" slug="secrets">
                  secrets lesson
                </LessonLink>
                .
              </Trap>
              <Trap title="A name that is almost right">
                <Code>API_SECRET</Code> or <Code>NUXT_APISECRET</Code> don’t match <Code>apiSecret</Code>, so the default
                stays and nothing warns you. Print which keys are set (never their values) at start-up.
              </Trap>
              <Trap title="Baked at build">
                <Code>process.env.X</Code> in nuxt.config.ts is evaluated while building, and the result is stored in the
                output. A build made on a CI machine keeps that machine’s value in every environment. See{' '}
                <LessonLink course="ship" slug="secrets-in-the-build">
                  secrets in the build
                </LessonLink>
                .
              </Trap>
              <Trap title="What the console shows">
                The sample is built with real Nuxt 4.7 (production build), served by its Node server and opened in
                headless Edge. The <Code>// @env:</Code> lines set the server’s environment at start-up, after the build.
                The page’s line prints twice from the server (one for <Code>page()</Code>, one for the browser’s request)
                and once from the browser. The secrets are fake.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this PR? What does the page show, and is the key in the HTML?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. It works, and that is the trap: public config is written into the HTML, so the secret key goes to every visitor. Keep sk_live keys private and call the payment provider from a server route; only a publishable key belongs under public."
              />
              <Quiz
                filename="predict.js"
                question="Two variables are set at start-up. What does /api/key return?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="none: neither name matches. apiSecret is set by NUXT_API_SECRET (NUXT_ plus the key in SNAKE_CASE). API_SECRET has no prefix and NUXT_APISECRET has no underscore between the words."
              />
              <Quiz
                filename="predict.js"
                question="What does the route print?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="NUXT_STRIPE_SECRET_KEY maps to the nested key stripe.secretKey and overrides it. NUXT_DEBUG has no matching key in runtimeConfig, so it is ignored and c.debug is undefined."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
