import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function RemoteEntryLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="remote-entry.js"
        steps={steps}
        outputTitle="browser"
        legend={[
          { swatch: 'bg-stack', label: 'in play now' },
          { swatch: 'bg-macro', label: 'a file or setting at rest' },
          { swatch: 'bg-micro', label: 'built, loaded, ran' },
          { swatch: 'bg-webapi', label: 'crossing between the apps' },
          { swatch: 'bg-neutral', label: 'built, not loaded' },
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
              A remote’s build writes one file meant for other apps: <Code>remoteEntry.js</Code>. Loading it as a script
              defines a global named after the remote’s <Code>name</Code>, the <Term>container</Term>. The container
              knows every module listed under <Code>exposes</Code> and which chunk holds each one, but it doesn’t load
              them: it waits to be asked.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="exposes">
                public name to private file. Only these names can be loaded from outside; each gets its own chunk,
                named <Code>__federation_expose_</Code> plus the name.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="init(shareScope)">
                the host calls it once, before anything else, to hand over the libraries it shares (React and the
                like), so the remote can use those instead of its own copies.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="get(name)">
                fetches that module’s chunk if needed and resolves to a factory; calling the factory gives the exports.
                An <Code>import … from 'header/Footer'</Code> in the host compiles to this call.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="The order">
                host <Code>main.js</Code>, then <Code>remoteEntry.js</Code>, then each chunk the page actually uses.
                The chunks wait for the entry, so the entry is one round trip in front of every remote module.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="Why one entry file">
            <p>
              The host is built without knowing the remote’s chunk names, and those names change with every build of the
              remote. The entry file is the indirection that makes that work: its name stays the same, it is rebuilt
              with the remote, and it maps the stable public names to whatever the chunks are called today. That is why
              the entry file must be served fresh while chunks can be cached for long, and why renaming the entry or the
              container breaks every host that points at it. In this sample the entry also carries the federation
              runtime itself, so it isn’t tiny: about 210 KB unminified, about 92 KB minified (measured with the same
              checker).
            </p>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Treat remoteEntry.js’s URL, the container name and each exposed name as a public API: changing any of them is a breaking release.',
                'Expose only what other teams should load; everything else stays private to the remote.',
                'Serve remoteEntry.js with a short cache and the chunks with hashed names and a long one.',
                'A chunk is fetched on first use, so a module the page never imports costs nothing.',
                'The entry is one request in front of every remote module: preload it if the page needs the remote right away.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="The container name is part of the address">
                <Code>header@http://…/remoteEntry.js</Code> means “load this script, then read the global{' '}
                <Code>header</Code>”. If the remote renames itself, the script loads fine and the global isn’t there, as
                quiz 3 shows.
              </Trap>
              <Trap title="A 404 shows up as a runtime error code">
                A missing entry file is reported as <Code>#RUNTIME-008</Code>, a missing container as{' '}
                <Code>#RUNTIME-001</Code>. Search the network tab for <Code>remoteEntry</Code> first: the status code
                tells the two apart.
              </Trap>
              <Trap title="A cached entry outlives its chunks">
                If a browser keeps an old <Code>remoteEntry.js</Code>, it asks for chunks a new deploy may have deleted.
                The{' '}
                <LessonLink course="mfe" slug="deploys-and-caching">
                  deploys and caching lesson
                </LessonLink>{' '}
                shows it; the{' '}
                <LessonLink course="web" slug="caching">
                  HTTP caching lesson
                </LessonLink>{' '}
                covers the headers.
              </Trap>
              <Trap title="What the console shows">
                The sample is built with real webpack 5 and <Code>@module-federation/enhanced</Code>, served on :3000
                (host) and :3001 (header) and opened in headless Edge. <Code>files()</Code> lists the built files,{' '}
                <Code>requests()</Code> what each server was asked for since the last call, and{' '}
                <Code>page.eval()</Code> runs an expression in the page.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="The host now imports both Header and Footer. How many files does the header’s server send?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="Three: remoteEntry.js and one chunk per imported module. The header’s own main.js still isn’t loaded."
              />
              <Quiz
                filename="predict.js"
                question="The header team sets filename: 'header-entry.js'. The host is unchanged. What does the page print?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The host still asks for remoteEntry.js, which no longer exists. The script fails to load, and the runtime reports RUNTIME-008. Both builds succeeded."
              />
              <Quiz
                filename="predict.js"
                question="Would you approve this PR? The header team renames its container from header to siteHeader."
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="No. The entry loads (200), but it now defines window.siteHeader while the host reads window.header, so there are no exports. Renaming the container needs every host to change in the same release."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
