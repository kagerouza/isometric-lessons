import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function MainAndRendererLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="main-and-renderer.js"
        steps={steps}
        outputTitle="electron"
        legend={[
          { swatch: 'bg-stack', label: 'happening now' },
          { swatch: 'bg-macro', label: 'main has it' },
          { swatch: 'bg-micro', label: 'the page has it' },
          { swatch: 'bg-webapi', label: 'missing in the page' },
          { swatch: 'bg-neutral', label: 'idle' },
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
              An Electron app is <Term>one Node process and a browser</Term>. The main process runs your{' '}
              <Code>main.js</Code> with all of Node and owns the app: windows, menus, files, the operating system. Each
              window is a renderer process, a Chromium page exactly like a browser tab, with the DOM and no Node. They
              share no memory. Anything one needs from the other goes through IPC, as a message.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="Main process">
                one per app, <Code>process.type === 'browser'</Code>. Node APIs, Electron’s app and window APIs, no
                DOM. If it blocks, every window stops responding.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Renderer process">
                one per window (roughly), sandboxed like a browser tab. Web APIs only; <Code>require</Code> and{' '}
                <Code>process</Code> are undefined by default.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Preload">
                a script that runs in the renderer before the page, with a few Electron APIs. It decides what the page
                may ask main for.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Put work that needs Node (files, databases, the network with secrets) in main or a utility process, never in the page.',
                'Keep nodeIntegration off and contextIsolation on (the defaults). Don’t turn them back on to make an error go away.',
                'Treat the page like a website: it shows things and asks main for what it needs through a small API.',
                'Share state by sending it. A global in main is invisible to every window.',
                'Keep main light: it runs the app’s event loop for every window at once.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="“require is not defined”">
                The usual quick fix found online is <Code>nodeIntegration: true</Code> and{' '}
                <Code>contextIsolation: false</Code>. It works, and it makes any script injected into the page as
                powerful as main. See{' '}
                <LessonLink course="electron" slug="node-in-the-page">
                  Node in the page
                </LessonLink>
                .
              </Trap>
              <Trap title="Old tutorials">
                Before Electron 5 pages had Node by default, and many examples still use <Code>require</Code> in the
                page or the <Code>remote</Code> module, which was removed in Electron 14. Code written from them does
                not run today, or runs only because someone weakened the defaults.
              </Trap>
              <Trap title="Reloading the page">
                A reload or a crash restarts the renderer: its variables start from zero, while main keeps its state
                (quiz 3). Keep the state that must survive in main or on disk.
              </Trap>
              <Trap title="What the console shows">
                The sample is a real Electron 39 app with one hidden window. <Code>main · </Code> lines are the main
                process, <Code>page · </Code> lines the page’s console.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this pull request? It loads the settings file straight from the page, since an Electron app has Node. What does the page print?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. The page has no require, so it throws before reading anything. Read the file in main and expose a getSettings() through the preload. Don’t re-enable nodeIntegration to make this work."
              />
              <Quiz
                filename="predict.js"
                question="Two windows load the same page, and each counts in a global. What does main print?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Each window is its own renderer with its own window object, so each counts from zero. Two windows of one app share nothing unless main passes it between them."
              />
              <Quiz
                filename="predict.js"
                question="The page counts in a global and tells main; main counts too, then reloads the page once. What does main print?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="The reload threw away the page’s globals, so it counts 1 again. Main is untouched by a reload, so its count reaches 2."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
