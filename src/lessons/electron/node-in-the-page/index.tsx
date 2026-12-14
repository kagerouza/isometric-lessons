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

export default function NodeInThePageLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="node-in-the-page.js"
        steps={steps}
        outputTitle="electron"
        legend={[
          { swatch: 'bg-stack', label: 'running now' },
          { swatch: 'bg-macro', label: 'at rest' },
          { swatch: 'bg-micro', label: 'safe / blocked / the fix' },
          { swatch: 'bg-webapi', label: 'a hole: Node reached or HTML injected' },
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
              Every page has bugs that let someone else’s text run as script: <Term>cross-site scripting</Term>. In a
              browser tab that script is stuck in the page. In an Electron window with Node turned on, the same script
              can call <Code>require</Code>, so a comment, a file name or a chat message can read files and start
              programs on the user’s machine. Three settings decide how far an injected script gets.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="nodeIntegration">
                puts <Code>require</Code> and <Code>process</Code> into the page. Off by default since Electron 5. Turning
                it on also turns the sandbox off.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="contextIsolation">
                runs the preload in its own JavaScript world, so the page can’t reach its variables or Node. On by
                default since Electron 12.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="sandbox">
                runs the renderer like a browser tab: even the preload only gets a small <Code>require</Code> that can’t load{' '}
                <Code>fs</Code> (quiz 2). On by default since Electron 20.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="The XSS itself">
                is still a bug with all three on: the script can use anything the preload exposed. Fix it like in a
                browser.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Never set nodeIntegration: true or contextIsolation: false for a window that shows anything you didn’t write, and that includes user data, file names and messages.',
                'Leave sandbox on. If a preload needs Node, do that work in main behind a narrow IPC call.',
                'Show untrusted text with textContent or your framework’s text binding, never innerHTML.',
                'Set a Content-Security-Policy without unsafe-inline, so inline handlers like onerror don’t run.',
                'Search new code and old tutorials for nodeIntegration, contextIsolation and sandbox: false before you approve.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="“Our pages are local”">
                A page loaded from your own files still shows data from outside: a document title, a server reply, a
                pasted link. The HTML is yours; the text inside it isn’t.
              </Trap>
              <Trap title="Isolation alone doesn’t bring the sandbox back">
                With nodeIntegration on and isolation on, the page gets no <Code>require</Code>, but the sandbox is off
                and the preload has full Node (quiz 1). One careless preload line is then enough.
              </Trap>
              <Trap title="Frames and new windows">
                <Code>nodeIntegrationInSubFrames</Code> and the settings a new window inherits can bring Node back where
                you didn’t expect it. Keep both at their defaults.
              </Trap>
              <Trap title="What the console shows">
                The sample is a real Electron 39 app that opens two hidden windows in turn. The comment is a string in the
                sample; it only reads the size of the sample’s own <Code>main.js</Code>. XSS in web pages:{' '}
                <LessonLink course="sec" slug="xss">
                  XSS
                </LessonLink>{' '}
                and{' '}
                <LessonLink course="sec" slug="dom-xss">
                  DOM XSS
                </LessonLink>
                ; CSP:{' '}
                <LessonLink course="web" slug="csp">
                  CSP
                </LessonLink>
                .
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this pull request? It turns nodeIntegration on and says that's fine because contextIsolation stays on. What do the preload and the page print?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. The page really gets no require, so the claim sounds right. But nodeIntegration turns the sandbox off, and the preload now has fs and everything else. The flag gains nothing and makes every preload bug worse. Remove it."
              />
              <Quiz
                filename="predict.js"
                question="A preload runs with the default settings (sandbox on). What does it get from require?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="A sandboxed preload has a require function, but it only loads a short list of modules, and fs is not one of them. Work that needs the disk goes to main, behind IPC."
              />
              <Quiz
                filename="predict.js"
                question="The window has the old, unsafe settings, but the page shows the comment with textContent. How many images does the page have?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="None. textContent makes the comment a text node, so the tag is shown as characters and no handler exists to run. The settings are still wrong, but this bug is gone. Fix both."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
