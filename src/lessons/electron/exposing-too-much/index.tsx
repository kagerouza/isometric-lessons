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

export default function ExposingTooMuchLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="exposing-too-much.js"
        steps={steps}
        outputTitle="electron"
        legend={[
          { swatch: 'bg-stack', label: 'being called now' },
          { swatch: 'bg-macro', label: 'a handler at rest' },
          { swatch: 'bg-micro', label: 'allowed as meant / blocked' },
          { swatch: 'bg-webapi', label: 'reached what it shouldn’t' },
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
              With context isolation on, the page can only touch what the preload passes to{' '}
              <Code>contextBridge.exposeInMainWorld</Code>. That object is the page’s whole{' '}
              <Term>attack surface</Term>: assume an attacker’s script will call every function on it with any
              arguments, because after one XSS bug that is exactly what happens. A preload that forwards a channel name
              or a path chosen by the page has given the page everything main can do.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="Too wide">
                <Code>invoke(channel, ...args)</Code>, <Code>on(channel, cb)</Code>, <Code>send(channel)</Code>, or{' '}
                <Code>ipcRenderer</Code> itself. The page picks the channel, so it reaches handlers meant for other
                screens and messages meant for the preload.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Narrow">
                one function per action, each with its channel written inside: <Code>orders()</Code>,{' '}
                <Code>saveDraft(text)</Code>, <Code>onCartChange(cb)</Code>.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Checked in main">
                handlers check their own arguments: allowed names, types, ranges. A path stays inside its folder.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="What the bridge does for you">
                the exposed object is frozen (quiz 3), and objects it passes to the page lose their prototype methods,
                so in Electron 39 an event’s <Code>sender</Code> reaches the page without a working <Code>invoke</Code>.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Expose one function per action, with the channel name fixed inside the preload. Never take a channel name from the page.',
                'Never expose ipcRenderer, or a wrapper around invoke, send or on that takes any channel.',
                'For events from main, expose a subscribe function for that one event, and pass only the data to the callback, not the event.',
                'Check every argument in main as if it came from the internet: types, allowed values, and paths resolved inside their folder.',
                'Give each window its own preload with only what that window needs; admin actions belong in an admin window’s preload.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="“The page is ours”">
                The preload’s API is reachable by any script that runs in the page: an XSS bug, a compromised npm
                package in the renderer bundle, an ad or analytics script. Design it for the worst of them.
              </Trap>
              <Trap title="An allowlist in the preload only">
                Checking the channel against a list in the preload is better than nothing, but main is the one doing the
                work. Keep the checks in main, where a new preload can’t forget them.
              </Trap>
              <Trap title="path.join isn’t a boundary">
                <Code>path.join(dir, name)</Code> happily walks out with <Code>../</Code>. Allow simple names with a
                pattern, or resolve the path and check it still starts with the folder plus a separator.
              </Trap>
              <Trap title="What the console shows">
                The sample is a real Electron 39 app; the injected script is the page’s own code. read prints the size
                of the sample’s own main.js, and admin:reset only returns a string. How the page could get a script in:{' '}
                <LessonLink course="electron" slug="node-in-the-page">
                  Node in the page
                </LessonLink>
                .
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this pull request? It exposes a generic on() so pages can subscribe to any event. The preload keeps a session token for itself. What does the page print?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. The page picks the channel, so it subscribes to session and gets the token the preload meant to keep. Expose onCartChange(cb) for the one event the page needs, and call cb with the data only."
              />
              <Quiz
                filename="predict.js"
                question="Both handlers read a template by name. The page passes ../main.js to each. What does it print?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The first handler joins the name onto templates/, walks out of the folder and returns the size of main.js. The second only accepts names like report.html, so it refuses. The check lives in main, where every preload gets it."
              />
              <Quiz
                filename="predict.js"
                question="An injected script tries to replace api.pay with its own function. What does the page print?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="contextBridge freezes the object it exposes. Assigning in a module (strict mode) throws a TypeError, and pay still calls main. The attacker can't change the API; they can still call it, which is why it must be narrow."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
