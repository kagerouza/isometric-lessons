import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function PluginsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="plugins.js"
        steps={steps}
        outputTitle="nuxt"
        legend={[
          { swatch: 'bg-stack', label: 'running now' },
          { swatch: 'bg-macro', label: 'a file or result at rest' },
          { swatch: 'bg-micro', label: 'ran where it should' },
          { swatch: 'bg-webapi', label: 'ran again' },
          { swatch: 'bg-neutral', label: 'skipped on this side' },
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
              A <Term>plugin</Term> is a function in <Code>app/plugins</Code> that Nuxt calls while it creates the app,
              before any page’s setup. On the server Nuxt creates a new app for <em>every request</em>, so every plugin
              runs once per request. In the browser it creates the app once, during hydration, so every plugin runs once
              per tab, and links never run them again. What a plugin returns under <Code>provide</Code> becomes{' '}
              <Code>$name</Code> on <Code>useNuxtApp()</Code>.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="Order by filename">
                plugins run sorted by file name, as strings: <Code>01.</Code>, <Code>02.</Code> prefixes fix the order.{' '}
                <Code>10.x</Code> sorts before <Code>2.x</Code>, so pad the numbers.
              </KeyItem>
              <KeyItem swatch="bg-neutral" name="Suffixes pick the side">
                <Code>.client.ts</Code> runs only in the browser, <Code>.server.ts</Code> only on the server; without a
                suffix it runs on both.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="provide">
                return <Code>{'{ provide: { money } }'}</Code> and every component can use <Code>$money</Code>. A value
                provided only by a <Code>.server</Code> plugin is missing in the browser.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Module scope is shared">
                code inside the function runs per request; a variable outside it lives as long as the server and is
                shared by every visitor. The <LessonLink course="nuxt" slug="state-and-payload">state lesson</LessonLink>{' '}
                shows the same leak with a ref.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Keep per-request state inside the plugin function (or in useState), never in a variable at module scope.',
                'Name plugins with zero-padded numbers (01, 02, 10) when order matters.',
                'Code that touches window, document or localStorage goes in a .client plugin or behind import.meta.client.',
                'Don’t provide from a .server plugin anything a component also uses in the browser.',
                'Keep plugins cheap: on the server they run for every request, before the page can start.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="localStorage in a plain plugin">
                On the server there is no <Code>window</Code> and no usable <Code>localStorage</Code>. A plugin that reads
                it without a guard throws during the request, and the page answers <Code>500</Code> to every visitor.
                Rename it to <Code>.client.ts</Code> or check <Code>import.meta.client</Code>.
              </Trap>
              <Trap title="Async plugins hold the page">
                A plugin that awaits something (a config fetch) delays every page on every request until it finishes.
                Fetch in the page with <Code>useFetch</Code> instead, or mark independent plugins{' '}
                <Code>parallel: true</Code>.
              </Trap>
              <Trap title="Module scope in a plugin file">
                <Code>let user</Code> at the top of the file is created once per server process. The first visitor fills
                it and every later visitor reads their value. Plugins re-run per request; their file’s top level does
                not.
              </Trap>
              <Trap title="What the console shows">
                The sample is built with real Nuxt 4.7 (production build), served by its Node server and opened in
                headless Edge. Lines are marked by where they ran: <Code>server · </Code>, <Code>browser · </Code>; the
                rest is printed by <Code>run.js</Code>, the driver that requests the page twice, opens it and clicks the
                link. The localStorage crash in the article was run too: the server answered 500.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this plugin? Ana visits, then Ben. What does each see?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. user lives at module scope, which the server creates once. Ana’s request fills it, ??= keeps it, and Ben sees Ana’s name. Read the cookie inside the plugin function (or use useState) so each request gets its own."
              />
              <Quiz
                filename="predict.js"
                question="Three numbered plugins. In which order do they run?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Nuxt sorts plugin files by name as strings, not as numbers: 1.config, 10.api, 2.auth. Pad the numbers (01, 02, 10) to get the order you meant."
              />
              <Quiz
                filename="predict.js"
                question="The region comes from a .server plugin. What does the page log on each side?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="db.server.ts runs only on the server, so $region exists there. In the browser the plugin isn’t even in the bundle, so $region is undefined during hydration. Send the value with useState or the runtime config instead."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
