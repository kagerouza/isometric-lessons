import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function StartupTimeLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="startup-time.js"
        steps={steps}
        outputTitle="electron"
        legend={[
          { swatch: 'bg-stack', label: 'happening now' },
          { swatch: 'bg-macro', label: 'loaded, at rest' },
          { swatch: 'bg-micro', label: 'shown / cached' },
          { swatch: 'bg-webapi', label: 'work in the way of startup' },
          { swatch: 'bg-neutral', label: 'hidden / idle' },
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
              Startup is a queue. Everything at the top level of <Code>main.js</Code>, and everything it requires,
              runs before Electron can report <Code>ready</Code>; only then can a window exist, and the window shows
              nothing until its page paints. To start fast, <Term>do less before the first frame</Term>: require only
              what the first window needs, and show the window when it has something to show.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="Eager requires">
                a require runs the module and its whole dependency tree immediately. Large libraries (PDF, charts,
                database drivers, SDKs) required at the top add directly to startup.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Lazy requires">
                require inside the function that needs it. The first call pays once; later calls get the cached module.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="ready-to-show">
                create the window with <Code>show: false</Code> and call <Code>win.show()</Code> in{' '}
                <Code>ready-to-show</Code>, after the first paint, instead of flashing an empty window.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Keep the top level of main.js small: create the window first, set up everything else after it.',
                'Require heavy modules where they are used, not at the top, and check that nothing on the startup path imports them indirectly.',
                'Create windows hidden and show them on ready-to-show, or give them a backgroundColor that matches the page.',
                'Bundle main and preload code (esbuild, Vite, webpack): one file loads much faster than hundreds of small ones from node_modules.',
                'Measure on a slow machine with a cold disk, and count what loads before ready; your laptop hides most of it.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Lazy in name only">
                Moving a require into a function does nothing if another module on the startup path still requires it
                at its own top (quiz 1). Follow the chain, or log when the heavy module loads.
              </Trap>
              <Trap title="The renderer starts too">
                A page that imports a huge bundle delays its first paint the same way. Split the bundle and load
                rarely used screens on demand.
              </Trap>
              <Trap title="Beyond lazy loading">
                Bigger apps go further: V8 snapshots of the main bundle, preloading in a utilityProcess, or keeping work
                off the main process entirely. See{' '}
                <LessonLink course="electron" slug="freezing-main">
                  Freezing the main process
                </LessonLink>
                .
              </Trap>
              <Trap title="What the console shows">
                The sample is a real Electron 39 app. The checker keeps windows hidden, so it logs where it would call{' '}
                <Code>win.show()</Code>. <Code>pdf.js</Code> and <Code>csv.js</Code> stand in for heavy modules; the
                console shows the order things happen, not how long they take.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this pull request? It says the sync engine is now lazy, because main only imports init() at the top. In what order do the lines print?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. Importing init still runs all of sync.js, whose first line requires engine.js. The engine loads before ready, exactly as before. Require the engine inside run(), and check the startup log."
              />
              <Quiz
                filename="predict.js"
                question="main.js registers a ready handler first, then does some work at the top level. In what order do the lines print?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="ready can only be reported after main.js has finished running, including every module it requires. Registering the handler early doesn't make it run early."
              />
              <Quiz
                filename="predict.js"
                question="getCsv requires csv.js every time it's called, three times. How often does the module load?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="Once. require caches a module by its path, so a lazy require costs a lookup after the first call. That's why require inside a handler is cheap enough to use freely."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
