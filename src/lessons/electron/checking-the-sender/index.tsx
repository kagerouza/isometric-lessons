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

export default function CheckingTheSenderLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="checking-the-sender.js"
        steps={steps}
        outputTitle="electron"
        legend={[
          { swatch: 'bg-stack', label: 'arriving or checked now' },
          { swatch: 'bg-macro', label: 'at rest' },
          { swatch: 'bg-micro', label: 'allowed or refused as meant' },
          { swatch: 'bg-webapi', label: 'a frame that gets through' },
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
              An IPC handler answers a channel, not a page. Every frame that can reach <Code>ipcRenderer</Code> for that
              channel gets the same answer: the window’s page, an iframe it embeds, or the page after it navigated
              somewhere else. Main gets the <Term>sender</Term> with every message; checking it is how a handler knows
              who is asking.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="event.sender">
                the window’s <Code>webContents</Code>. Every frame in the window shares it, so comparing it only proves
                the message came from that window (quiz 1).
              </KeyItem>
              <KeyItem swatch="bg-micro" name="event.senderFrame">
                the exact frame that sent the message. Compare it with <Code>event.sender.mainFrame</Code>, or parse its{' '}
                <Code>url</Code> and compare the origin.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="nodeIntegrationInSubFrames">
                runs the preload in every iframe, so embedded content gets your api. Off by default.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Navigation">
                if the top page itself navigates to another site, it is still the main frame. Block navigation too (next
                lesson), or check the origin.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Leave nodeIntegrationInSubFrames off. Embedded content talks to your page with postMessage, and your page decides what to forward.',
                'In every handler that does something that matters, check event.senderFrame: the main frame, and an origin you serve.',
                'Compare origins with new URL(frame.url).origin or protocol, never with includes, startsWith on the whole URL, or a regex without anchors.',
                'Put the check in one helper and call it at the top of every handler, so a new handler can’t forget it.',
                'Return a refusal as a value, and log it: a refused sender is worth knowing about.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Comparing webContents">
                <Code>event.sender === win.webContents</Code> reads like a sender check, but an iframe in that window
                passes it. Compare frames.
              </Trap>
              <Trap title="Matching URLs as strings">
                <Code>url.includes(&apos;index.html&apos;)</Code> or <Code>startsWith(&apos;https://app.example&apos;)</Code>{' '}
                match attacker URLs such as <Code>https://app.example.evil.test</Code>. Parse the URL and compare whole
                parts.
              </Trap>
              <Trap title="file:// is one origin">
                All local files share one origin. If the app ever loads a file it didn’t ship, an origin check on{' '}
                <Code>file:</Code> passes it too. A custom protocol gives your files their own origin.
              </Trap>
              <Trap title="What the console shows">
                The sample is a real Electron 39 app; the “third-party widget” is a page served by a local server on
                127.0.0.1 inside the sample. pay only returns a string. The bridge itself:{' '}
                <LessonLink course="electron" slug="exposing-too-much">
                  Exposing too much
                </LessonLink>
                .
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this pull request? pay now checks that the message comes from the app's own window. The iframe pays 999. What does it print?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. event.sender is the window's webContents, and every frame in the window shares it, so the iframe passes the check. Compare event.senderFrame with event.sender.mainFrame instead."
              />
              <Quiz
                filename="predict.js"
                question="Same page and widget, but nodeIntegrationInSubFrames is left at its default. What do the page and the widget see?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="By default the preload runs only in the main frame, so the widget has no api at all. Keep it that way, and still check the sender in main in case a future change turns the flag on."
              />
              <Quiz
                filename="predict.js"
                question="pay allows senders whose URL includes /index.html. The widget's own page is also called index.html. What does the widget get?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="It gets paid: http://127.0.0.1:port/index.html includes /index.html too. Searching a URL as a string matches anything that contains the text. Parse it and compare the origin, or compare frames."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
