import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function ViteFederationLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="vite-federation.js"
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
              Module Federation is a protocol, not a webpack feature: a remote publishes an entry with two functions,{' '}
              <Code>init</Code> and <Code>get</Code>, and any host that speaks the protocol can call them. The{' '}
              <Code>@module-federation/vite</Code> plugin builds a remote (or a host) from a Vite app. What differs is
              the <Term>format of the entry</Term>. Vite outputs ES modules, so its <Code>remoteEntry.js</Code> must be
              loaded with <Code>import()</Code>. A webpack host loads a <Code>name@url</Code> remote with a classic{' '}
              <Code>&lt;script&gt;</Code> and reads a global, so it needs a script-format entry.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="remoteEntry.js (ESM)">
                Vite’s main entry: <Code>import</Code> lines at the top, <Code>export {'{ get, init }'}</Code> at the
                end. Vite hosts load it with <Code>type: 'module'</Code>.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="varFilename">
                a second, tiny entry in script format. It sets <Code>globalThis.cart</Code> and forwards{' '}
                <Code>get</Code> and <Code>init</Code> to <Code>import()</Code> of the real entry.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="The host’s side">
                webpack: <Code>cart@…/varEntry.js</Code>. Vite: an object with <Code>type: 'module'</Code>, a{' '}
                <Code>name</Code> and the <Code>entry</Code> URL of <Code>remoteEntry.js</Code>.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Many small files">
                Vite splits the federation runtime and the shared map into their own chunks: four files after the two
                entries here, against one chunk for a webpack remote.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="Mixing bundlers across teams">
            <p>
              Because the protocol is the contract, each team can pick its own bundler, and a team can move from webpack
              to Vite without the host noticing, as long as it keeps the same <Code>name</Code>, the same exposed paths
              and an entry in the format each host loads. The{' '}
              <LessonLink course="mfe" slug="webpack-federation">
                webpack lesson
              </LessonLink>{' '}
              has the host side line by line; here only the URL changes. Shared libraries still negotiate across bundlers
              through the same share scope, so the{' '}
              <LessonLink course="mfe" slug="shared-singletons">
                singleton rules
              </LessonLink>{' '}
              apply unchanged.
            </p>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'In a Vite host, give every remote an explicit type: module for Vite remotes, var for webpack remotes.',
                'If any webpack host loads your Vite remote, keep varFilename and point that host at the var file.',
                'Treat the entry file names as part of your public API: renaming or dropping one breaks hosts you may not own.',
                'Keep the same federation name across a bundler switch: the host looks the container up by name.',
                'Count the requests: a Vite remote fetches several small chunks, which matters on slow networks.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="A missing type warns, then fails">
                In a Vite host, a remote object without <Code>type</Code> falls back to <Code>'var'</Code>. The build
                only prints a warning; in the browser the ES module entry is run as a script and fails with the same{' '}
                <Code>SyntaxError</Code> as in quiz 1.
              </Trap>
              <Trap title="The var entry needs a script tag">
                <Code>varEntry.js</Code> finds the real entry next to itself through{' '}
                <Code>document.currentScript</Code>. Loading it any other way (as a module, or from a worker) logs an
                error and resolves the entry against <Code>/</Code>.
              </Trap>
              <Trap title="What the console shows">
                The cart is built with real Vite 8 and <Code>@module-federation/vite</Code>, the host with webpack 5 and{' '}
                <Code>@module-federation/enhanced</Code>, each served by a small static server and opened in headless
                Edge. Lines marked <Code>browser · </Code> come from the page; the rest is printed by the driver,{' '}
                <Code>run.js</Code>, which fetches the two entries and lists the cart server’s requests.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="The webpack host points straight at the Vite remote’s remoteEntry.js. What does the browser print?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="webpack loads name@url remotes with a classic script tag. remoteEntry.js starts with import lines, which a classic script can’t parse, so no container global appears and the runtime gives up with RUNTIME-001."
              />
              <Quiz
                filename="predict.js"
                question="A Vite host loads the same remote with type: 'module'. Is there a window.cart global afterwards?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="No. With type: 'module' the runtime import()s remoteEntry.js and keeps the module’s exports; nothing is written to window. Only the var entry creates a global, because a script has no other way to hand its exports over."
              />
              <Quiz
                filename="predict.js"
                question="Would you approve this PR? The cart team drops varFilename because their own hosts use Vite."
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="No. A webpack host still points at varEntry.js, which now 404s, so the script fails to load (RUNTIME-008) and the cart never mounts. An entry file is public API: check every host before removing one."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
