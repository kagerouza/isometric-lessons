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

export default function CustomProtocolsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="custom-protocols.js"
        steps={steps}
        outputTitle="electron"
        legend={[
          { swatch: 'bg-stack', label: 'happening now' },
          { swatch: 'bg-macro', label: 'at rest' },
          { swatch: 'bg-micro', label: 'served or refused as meant' },
          { swatch: 'bg-webapi', label: 'a file outside the app’s folder' },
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
              <Code>loadFile</Code> is the easy way to show the app’s pages, and it gives them a <Code>file://</Code>{' '}
              address. Every <Code>file://</Code> page shares one origin, and in Electron it can read{' '}
              <Term>any file the user can</Term>. A custom scheme such as <Code>app://</Code> gives your pages their own
              origin and puts one function in charge of every file they load: your protocol handler. That handler is now
              the boundary, so it has to check paths the way a web server does.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="file://">
                one origin for every local file, readable by fetch and XHR from any file:// page. Fine for a demo, risky
                once any untrusted text reaches the page.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="registerSchemesAsPrivileged">
                called before <Code>ready</Code>: <Code>standard</Code> gives the scheme real origins and relative URLs,{' '}
                <Code>secure</Code> treats it like https, <Code>supportFetchAPI</Code> lets pages fetch it (quiz 3).
              </KeyItem>
              <KeyItem swatch="bg-macro" name="protocol.handle">
                answers every request on the scheme with a Response, often from <Code>net.fetch</Code> of a file URL.
                It can add headers such as a Content-Security-Policy.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="The path check">
                decode, resolve against the folder, then require the result to start with the folder plus{' '}
                <Code>path.sep</Code>. Refuse everything else.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Serve the app’s pages from a custom scheme registered as standard and secure, not from file://.',
                'In the handler, decode the path, resolve it against the app folder, and refuse anything that doesn’t start with the folder plus path.sep.',
                'Never check for ".." on the raw string: decode first, resolve, then compare.',
                'Add a Content-Security-Policy header in the handler, with script-src \'self\' and no unsafe-inline.',
                'Never serve a folder that also holds secrets, settings or user data; serve only the folder the UI ships in.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Decode before join">
                The URL parser turns <Code>%2e</Code> into a dot but leaves <Code>%2f</Code> and <Code>%5c</Code> encoded.
                A handler that decodes after its checks, or joins after decoding without checking, lets{' '}
                <Code>..%2f</Code> through.
              </Trap>
              <Trap title="startsWith without a separator">
                <Code>/app/ui-private/key.txt</Code> starts with <Code>/app/ui</Code>. Compare with{' '}
                <Code>root + path.sep</Code>, or use <Code>path.relative</Code> and refuse results that start with{' '}
                <Code>..</Code> (quiz 1).
              </Trap>
              <Trap title="Unregistered schemes">
                Without <Code>registerSchemesAsPrivileged</Code>, an app:// page has origin <Code>null</Code> and can’t use
                fetch on its own scheme (quiz 3). Register before <Code>app.whenReady</Code>.
              </Trap>
              <Trap title="What the console shows">
                The sample is a real Electron 39 app with one hidden window; the page’s fetches are run from main with
                executeJavaScript, and they only print status and length of the sample’s own files. How a script gets
                into the page in the first place:{' '}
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
                question="Would you approve this pull request? The handler resolves the path and checks it starts with the ui folder. A page asks for ../ui-private/key.txt. What do the two checks return?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. The resolved path ends in ui-private/key.txt, and that starts with the ui folder's path, so the PR's check serves it. With path.sep added, ui-private no longer matches and the request gets a 404."
              />
              <Quiz
                filename="predict.js"
                question="The same window loads a file:// page, then an app:// page. Each tries to fetch the sample's main.js by its file URL. What happens?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The file:// page reads it (200). The app:// page has its own origin and Chromium refuses to load a local file from it. Moving the UI to app:// closes the whole disk, not just one path."
              />
              <Quiz
                filename="predict.js"
                question="The app:// scheme is handled but never registered as privileged. What is the page's origin, and can it fetch its own CSS?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="The origin is null and fetch refuses the scheme. Without standard and supportFetchAPI, a custom scheme works for loading a page and not much else. Register it before the app is ready."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
