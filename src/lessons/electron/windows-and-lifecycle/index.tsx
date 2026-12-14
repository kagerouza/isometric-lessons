import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function WindowsAndLifecycleLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="windows-and-lifecycle.js"
        steps={steps}
        outputTitle="electron"
        legend={[
          { swatch: 'bg-stack', label: 'firing or sending now' },
          { swatch: 'bg-macro', label: 'listening / open' },
          { swatch: 'bg-micro', label: 'delivered / closed cleanly' },
          { swatch: 'bg-webapi', label: 'blocked' },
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
              Windows come and go; the app is main, and it lives until something calls <Code>app.quit()</Code>.
              Closing is <Term>a request a window can refuse</Term> (<Code>close</Code> with{' '}
              <Code>preventDefault</Code>), and quitting is a sequence of events that closes every window first. Windows
              can talk to each other directly through a pair of message ports, so main doesn’t have to relay every
              message.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="window-all-closed">
                without a listener, Electron quits when the last window closes. With one, your handler decides. The
                usual rule: quit, except on macOS.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="close / closed">
                <Code>close</Code> fires first and can be cancelled; <Code>closed</Code> fires when the window is gone.{' '}
                <Code>destroy()</Code> skips <Code>close</Code> entirely.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Quitting">
                <Code>before-quit</Code>, then every window’s <Code>close</Code>, then <Code>will-quit</Code> and{' '}
                <Code>quit</Code>. A window that refuses to close cancels the whole quit.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="MessageChannelMain">
                two connected ports; main hands one to each window with <Code>webContents.postMessage</Code>, and the
                windows talk without main.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Handle window-all-closed explicitly: quit on Windows and Linux, stay open on macOS and recreate a window on activate.',
                'Guard unsaved work in the window’s close event, and save state that must survive in before-quit.',
                'If the app keeps running with no windows, give the user a way back and a way out (a tray icon with Quit).',
                'Use destroy() only when you mean to throw work away; it skips close handlers.',
                'For chatty window-to-window traffic, hand the windows a MessageChannelMain instead of relaying through main.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="An app that never quits">
                An empty window-all-closed listener keeps the process alive with no window and no tray (quiz 1). On
                Windows it shows up only in Task Manager, and the next launch may find the old one still holding files.
              </Trap>
              <Trap title="Quit that does nothing">
                A close handler that always calls preventDefault silently cancels app.quit() too, and the system’s shut
                down or log out waits on it (quiz 2). Ask the user, then close for real.
              </Trap>
              <Trap title="Platform differences">
                On macOS closing the last window normally keeps the app running and the dock icon reopens it through{' '}
                <Code>activate</Code>. Test both paths if you ship to both.
              </Trap>
              <Trap title="What the console shows">
                The sample is a real Electron 39 app on Windows with two hidden windows; closing and saving are calls in
                the sample. On macOS the last three lines would not appear, because the handler doesn’t quit there.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this pull request? It stops the app quitting when the window closes, so it keeps syncing in the background. What is printed?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. The process keeps running with zero windows and no tray icon, so the user can’t see it, reopen it or quit it. Add a tray with Open and Quit, or quit when the window closes."
              />
              <Quiz
                filename="predict.js"
                question="The window always blocks closing, and the user picks Quit. What is printed?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="before-quit fires, then quitting asks the window to close, the window refuses, and the quit is cancelled: will-quit never fires and the window stays. Show a Save dialog, then close."
              />
              <Quiz
                filename="predict.js"
                question="A window guards unsaved work in close, and a “force close” button calls destroy(). What is printed?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="destroy() skips the close event, so the guard never runs and the draft is gone. Only closed fires. Use it for windows that hold nothing worth saving."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
