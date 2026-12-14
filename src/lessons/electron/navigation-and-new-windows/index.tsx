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

export default function NavigationAndNewWindowsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="navigation-and-new-windows.js"
        steps={steps}
        outputTitle="electron"
        legend={[
          { swatch: 'bg-stack', label: 'happening now' },
          { swatch: 'bg-macro', label: 'a guard at rest' },
          { swatch: 'bg-micro', label: 'blocked / the app’s own page' },
          { swatch: 'bg-webapi', label: 'the attacker’s page on screen' },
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
              An Electron window is a browser with no address bar, no tabs and the app’s name on it. Whatever it shows,
              the user believes is the app. By default it follows links and opens new windows like a browser does, so one
              link or one injected script can put <Term>someone else’s page inside your app’s frame</Term>, ready to ask
              for a password. Main gets a say before either happens.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="will-navigate">
                fires before the window leaves its page for a link, a form or <Code>location.href</Code>. Call{' '}
                <Code>preventDefault()</Code> to stay.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="setWindowOpenHandler">
                runs for <Code>window.open</Code> and <Code>target=_blank</Code>. Return{' '}
                <Code>{'{ action: \'deny\' }'}</Code>, or <Code>allow</Code> with safe settings for windows the app
                really opens.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="will-redirect">
                a server redirect during an allowed navigation doesn’t fire will-navigate again (quiz 3). Check it here
                too.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="shell.openExternal">
                hands a URL to the operating system, which opens whatever app owns its scheme: a browser for https, but
                also file managers, network shares and other apps (quiz 1).
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Add will-navigate and will-redirect guards to every window, and allow only the app’s own pages.',
                'Set a window open handler on every window that returns deny unless the URL is one the app opens itself.',
                'Before shell.openExternal, parse the URL and allow only https and the hosts you expect.',
                'Compare a parsed URL’s protocol and hostname with an allowlist; never match the URL as a string.',
                'Register the guards in app.on(\'web-contents-created\') so windows added later get them too.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Look-alike hosts">
                <Code>https://docs.example.com.evil.test</Code> starts with your host, and in{' '}
                <Code>https://docs.example.com@evil.test</Code> your host is only the user name. Parsed with{' '}
                <Code>new URL</Code>, both have hostname <Code>evil.test</Code> (quiz 2).
              </Trap>
              <Trap title="Allowing new windows">
                A window opened with <Code>allow</Code> gets settings from <Code>overrideBrowserWindowOptions</Code> and
                its opener. Pass them explicitly, with no preload you don’t mean to share.
              </Trap>
              <Trap title="Navigation also changes who sends IPC">
                If the main frame navigates to another site, that site’s page is now the main frame and can call your
                preload’s api. Blocking navigation also protects{' '}
                <LessonLink course="electron" slug="checking-the-sender">
                  the sender check
                </LessonLink>
                .
              </Trap>
              <Trap title="What the console shows">
                The sample is a real Electron 39 app with hidden windows; the attacker’s site is a local server on
                127.0.0.1 inside it. In quiz 1, <Code>openExternal</Code> only logs: the sample never calls{' '}
                <Code>shell.openExternal</Code>.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this pull request? Every new-window link now opens in the user's browser through shell.openExternal (a stand-in that logs here). Which URLs would it open?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. All three go to the operating system: a local script and a network share as well as the help page. Parse the URL and open only https links to hosts you expect; deny everything else."
              />
              <Quiz
                filename="predict.js"
                question="allowed() parses the URL and checks the protocol and the host. Which of the four URLs pass?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Only the first. The look-alikes have hostname evil.test once parsed, and the last one is http. A string check such as startsWith('https://docs.example.com') would have let the first look-alike through."
              />
              <Quiz
                filename="predict.js"
                question="will-navigate allows only /ok. The server answers /ok with a redirect to /evil. Where does the window end up?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="On /evil. will-navigate saw /ok and allowed it; the redirect is part of the same navigation and fires will-redirect instead. Guard both events."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
