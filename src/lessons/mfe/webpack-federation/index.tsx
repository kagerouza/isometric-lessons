import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function WebpackFederationLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="webpack-federation.js"
        steps={steps}
        outputTitle="browser"
        legend={[
          { swatch: 'bg-stack', label: 'in play now' },
          { swatch: 'bg-macro', label: 'a file or setting at rest' },
          { swatch: 'bg-micro', label: 'loaded, ran, shown' },
          { swatch: 'bg-webapi', label: 'crossing between the apps, failed' },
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
              In webpack, federation is one plugin, <Code>ModuleFederationPlugin</Code>, configured on every app. A
              remote gives it a <Code>name</Code>, a <Code>filename</Code> and <Code>exposes</Code>; a host gives it{' '}
              <Code>remotes</Code>; both may give it <Code>shared</Code>. The catch is timing: remote modules and shared
              libraries arrive over the network, so the code that uses them must not run until they have. An{' '}
              <Term>async boundary</Term>, the <Code>import('./bootstrap')</Code> entry, is where webpack waits.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="name / filename / exposes">
                the remote’s side: the global its entry defines, the entry’s file name, and public names (each starting
                with <Code>./</Code>) mapped to private files.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="remotes">
                the host’s side: an import prefix mapped to <Code>name@url</Code>. The prefix is local to the host; the
                name before the <Code>@</Code> must match the remote’s <Code>name</Code>.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="import('./bootstrap')">
                makes the app a separate chunk. Loading a chunk is the hook where federation fetches remote modules and
                settles shared versions, before any of that chunk’s code runs.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Without it">
                <Code>main.js</Code> needs those modules synchronously as it starts, and they don’t exist yet. A remote
                import fails as a missing factory; a shared library fails with <Code>#RUNTIME-006</Code>.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="Why the boundary works">
            <p>
              webpack loads a chunk through a list of handlers, one per kind of thing the chunk depends on. Federation
              adds two: one that fetches remote modules through their containers, and one that picks and loads shared
              libraries. Both run when the bootstrap chunk is requested, alongside the chunk’s own download, so by the
              time <Code>bootstrap.js</Code> runs, <Code>header/Header</Code> is an ordinary module with its exports
              ready. The entry file itself has to stay free of remote and shared imports; it can be a single line. The
              same idea, applied per component instead of per app, is a lazy import; see React’s{' '}
              <LessonLink course="react" slug="suspense-use">
                Suspense lesson
              </LessonLink>
              .
            </p>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Keep the entry file to import(\'./bootstrap\') and put the app, including every remote and shared import, behind it.',
                'Start every exposes key with ./ and let hosts write the part after it: header/Header.',
                'Treat name, filename and the exposes keys as the remote’s public API.',
                'Use eager: true on a shared library only when the host truly cannot have an async boundary: it moves the library into main.js.',
                'Both builds succeed whatever the other side says: test host and remote together before shipping either.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Two different errors for one mistake">
                Without the bootstrap, a remote import fails with <Code>reading 'call'</Code>, and a shared library
                with <Code>loadShareSync failed!</Code> (quiz 1). Both mean the same thing: something was needed before
                the async boundary.
              </Trap>
              <Trap title="eager: true moves the cost to every page">
                An eager shared library is bundled into <Code>main.js</Code> and offered from there, so the host starts
                without a boundary (quiz 2), but the library is now in the host’s first download even when a remote
                would have supplied it.
              </Trap>
              <Trap title="The host’s remote key is only a local alias">
                <Code>remotes: {'{'} nav: 'header@…' {'}'}</Code> works if the host then imports{' '}
                <Code>nav/Header</Code>. What must match is the part before the <Code>@</Code>, the remote’s own name.
              </Trap>
              <Trap title="What the console shows">
                The sample is built with real webpack 5 and <Code>@module-federation/enhanced</Code>, served on :3000
                (host) and :3001 (header) and opened in headless Edge. <Code>write()</Code> replaces the host’s
                index.js and <Code>build('host')</Code> rebuilds the host alone; <Code>requests()</Code> lists what the
                servers were asked for since the last call.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="The host shares react and imports it straight from index.js, with no bootstrap. What does the page print?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="react is shared, so it must come from the share scope, which is settled at the async boundary. There is none, so the synchronous lookup fails (RUNTIME-006) and the log line never runs."
              />
              <Quiz
                filename="predict.js"
                question="Same host, but react is shared with eager: true. What prints, and which files did the host build?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="It works: an eager shared library is built into main.js and available at once. There is no separate React chunk any more; every visit downloads it with main.js."
              />
              <Quiz
                filename="predict.js"
                question="Would you approve this PR? The header team writes its exposes key as Header instead of './Header'."
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="No. Both builds pass, but the container now lists the module under a different name, and the host’s import of header/Header asks for ./Header, which isn’t there. Keep the ./ prefix."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
