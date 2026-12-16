import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function DeployingLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="deploying.js"
        steps={steps}
        outputTitle="nuxt"
        legend={[
          { swatch: 'bg-stack', label: 'in play now' },
          { swatch: 'bg-macro', label: 'a file or setting at rest' },
          { swatch: 'bg-micro', label: 'built, read at start, served as meant' },
          { swatch: 'bg-webapi', label: 'frozen at build time' },
          { swatch: 'bg-neutral', label: 'ignored or not needed' },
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
              <Code>nuxt build</Code> turns your project into one self-contained folder, <Code>.output</Code>: the
              server code with only the packages it imports, the public files, and any pages it prerendered. A{' '}
              <Term>preset</Term> decides its shape (a Node server by default). Two moments matter and they happen on
              different machines: <em>build time</em>, when <Code>nuxt.config.ts</Code> runs and everything it reads
              is frozen into the output, and <em>start time</em>, when the server reads its environment.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name=".output">
                <Code>server/index.mjs</Code> plus <Code>server/node_modules</Code>, <Code>public/</Code>,{' '}
                <Code>nitro.json</Code>. Copy it and run <Code>node .output/server/index.mjs</Code>; no install step.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="NUXT_ variables">
                read at start: <Code>NUXT_API_BASE</Code> overrides <Code>runtimeConfig.apiBase</Code>,{' '}
                <Code>NUXT_PUBLIC_SHOP</Code> overrides <Code>runtimeConfig.public.shop</Code>. <Code>PORT</Code> and{' '}
                <Code>HOST</Code> too.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="process.env in the config">
                read at build: whatever the build machine had is what production gets, whatever you set at start.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Prerender">
                <Code>{"'/about': { prerender: true }"}</Code> (or <Code>{"'/**'"}</Code> for the whole site, or{' '}
                <Code>nuxt generate</Code>) renders pages at build time into plain HTML files.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Build once, configure at start: one .output for staging and production, different NUXT_ variables.',
                'Give every runtimeConfig key a default in nuxt.config.ts and set the real value with its NUXT_ name at start.',
                'Don’t read process.env for deploy-specific values in nuxt.config.ts; it’s frozen at build.',
                'Ship only .output (a Docker image can copy just that folder); the project’s node_modules stays behind.',
                'Prerender only pages that are the same for every visitor until the next build.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="The name must match the key">
                <Code>NUXT_</Code> + the key path in SCREAMING_SNAKE_CASE: <Code>apiBase</Code> is{' '}
                <Code>NUXT_API_BASE</Code>, <Code>public.shop</Code> is <Code>NUXT_PUBLIC_SHOP</Code>. A variable
                without the prefix, or for a key that isn’t in <Code>runtimeConfig</Code>, is silently ignored.
              </Trap>
              <Trap title="Prerendered means frozen">
                A prerendered page is rendered once, at build, with no cookies and no request. Anything personal on it
                renders as the guest version, for everyone, until you build again.
              </Trap>
              <Trap title="Secrets in the build">
                A secret read in <Code>nuxt.config.ts</Code> ends up inside the build (and, under{' '}
                <Code>public</Code>, in every page). Keep secrets in private runtime config set at start; see the
                Shipping course’s{' '}
                <LessonLink course="ship" slug="secrets-in-the-build">
                  secrets in the build
                </LessonLink>
                .
              </Trap>
              <Trap title="What the console shows">
                The sample is built with real Nuxt 4.7 and the default node-server preset, then started with{' '}
                <Code>node .output/server/index.mjs</Code>. The <Code>// @env:</Code> lines set the started
                server’s environment only; the build doesn’t see them. <Code>run.js</Code> looks inside .output and
                prints names and true/false, never sizes or hashes, which change between builds.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this fix? The server starts with API_URL set. What does the page show?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. process.env.API_URL is read when nuxt build runs, where it wasn’t set, so localhost is frozen into the build. Keep a default in the config and set NUXT_PUBLIC_API_URL when the server starts."
              />
              <Quiz
                filename="predict.js"
                question="The home page is prerendered and reads a cookie. Ana requests it with her cookie. What prints?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The build rendered / once, with no request and no cookie, and saved the guest page. At runtime the server sends that file: no render line, and Ana sees Hi guest."
              />
              <Quiz
                filename="predict.js"
                question="Two variables are set at start. What does /api/config return?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="NUXT_API_BASE matches the apiBase key and replaces it. TOKEN has no NUXT_ prefix, so Nuxt never maps it to the token key: it keeps its default, none. The right name is NUXT_TOKEN."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
