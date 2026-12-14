import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function ReviewElectronAppLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="review-electron-app.js"
        steps={steps}
        outputTitle="electron"
        legend={[
          { swatch: 'bg-stack', label: 'under review now' },
          { swatch: 'bg-macro', label: 'not reviewed yet' },
          { swatch: 'bg-micro', label: 'the fix' },
          { swatch: 'bg-webapi', label: 'a hole, with its evidence' },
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
              Reviewing an Electron app is reviewing <Term>what the page is allowed to do</Term>. Assume that one day
              some script you didn’t write runs in the page: a note’s HTML, a compromised dependency, a site a link
              opened. Then read the app from that script’s point of view: what it can reach (the window settings), what
              it can ask for (the preload and the IPC handlers), and where it can go (navigation). Each answer should
              be “as little as possible”.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="Window settings">
                <Code>nodeIntegration: true</Code> or <Code>contextIsolation: false</Code> turns any script in the page
                into code with the user’s rights. See{' '}
                <LessonLink course="electron" slug="node-in-the-page">
                  Node in the page
                </LessonLink>
                .
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="The preload">
                exposing <Code>ipcRenderer</Code> or a generic channel hands over every handler. See{' '}
                <LessonLink course="electron" slug="exposing-too-much">
                  Exposing too much
                </LessonLink>
                .
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="The handlers">
                each one is an API facing untrusted input: paths, sizes, URLs all need checking. See{' '}
                <LessonLink course="electron" slug="checking-the-sender">
                  Checking the sender
                </LessonLink>{' '}
                and{' '}
                <LessonLink course="electron" slug="custom-protocols">
                  file:// and custom protocols
                </LessonLink>
                .
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Navigation">
                without a <Code>will-navigate</Code> guard, a link takes the privileged window anywhere. See{' '}
                <LessonLink course="electron" slug="navigation-and-new-windows">
                  Navigation and new windows
                </LessonLink>
                .
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Keep the defaults: nodeIntegration off, contextIsolation on, sandbox on. Reject any change that turns one off.',
                'Expose named functions with contextBridge, never ipcRenderer itself or a channel name the page chooses.',
                'Treat every handler argument as hostile: allow-list file names (or resolve the path and check it stays inside the folder), cap sizes, validate types.',
                'Block navigation and new windows to anything but your own pages; open external links with shell.openExternal after checking the scheme.',
                'Write data to userData, never beside the code (see Where data lives).',
                'Return plain data from handlers (see What crosses IPC), and run the app with a hostile page once before release.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="It all works">
                None of these holes shows up in a demo: every feature works, and the dangerous settings often make code
                shorter. Review the settings and the bridge, not just the behaviour.
              </Trap>
              <Trap title="Fixing the string, not the path">
                Removing <Code>../</Code> from a name is not a fix: <Code>....//</Code> turns back into <Code>../</Code>{' '}
                after one pass (quiz 1). Resolve the full path and check that it starts with the folder, or look the name
                up in a list.
              </Trap>
              <Trap title="Order of the fixes">
                Fix what lets other code run first (Node in the page, the open preload, navigation), then what leaks
                data (any path), then what breaks for users (settings beside the code, functions in replies).
              </Trap>
              <Trap title="What the console shows">
                The sample is a real Electron 39 app with a hidden window. The “other site” is a local http server on
                127.0.0.1 standing in for any site a link could open, and each hole is shown with something harmless:{' '}
                <Code>typeof require</Code>, reading the app’s own <Code>main.js</Code>, a file path. Read the earlier
                lessons:{' '}
                <LessonLink course="electron" slug="main-and-renderer">
                  Main and renderer
                </LessonLink>
                ,{' '}
                <LessonLink course="electron" slug="preload-and-isolation">
                  Preload and context isolation
                </LessonLink>
                ,{' '}
                <LessonLink course="electron" slug="what-crosses-ipc">
                  What crosses IPC
                </LessonLink>
                ,{' '}
                <LessonLink course="electron" slug="where-data-lives">
                  Where data lives
                </LessonLink>
                .
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this fix? The doc reader now strips ../ from the name. What do the three reads print?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. replace removes the first ../ only, and ....// collapses into a fresh ../, so the third read climbs out and returns main.js. Resolve the path and check that it stays inside docs, or allow only known names."
              />
              <Quiz
                filename="predict.js"
                question="The page clicks a link to an outside site. main has a will-navigate guard that allows only file: pages. What prints?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="will-navigate fires before the request, so preventDefault stops it: the site is never contacted and the window stays on its own page. Open outside links in the browser with shell.openExternal instead."
              />
              <Quiz
                filename="predict.js"
                question="With the default webPreferences, the preload also sets window.ipc. What can the page see?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="The page has no require, and window.ipc was set in the preload's own isolated world, so the page doesn't see it. Only what contextBridge exposes crosses: here one function, done."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
