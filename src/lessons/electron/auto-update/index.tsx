import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function AutoUpdateLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="auto-update.js"
        steps={steps}
        outputTitle="electron"
        legend={[
          { swatch: 'bg-stack', label: 'the updater’s state now' },
          { swatch: 'bg-macro', label: 'published / running' },
          { swatch: 'bg-micro', label: 'verified, ready to install' },
          { swatch: 'bg-webapi', label: 'failed' },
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
              An updater is a small <Term>state machine</Term>: idle → checking → downloading → downloaded → installed
              on quit, with every failure leading back to idle. It is also the most powerful code in your app: whatever
              it installs runs with the user’s full rights on the next start. So it has two jobs: never get stuck or
              do the same work twice, and never install a file you didn’t publish.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="The feed">
                a small file (<Code>latest.yml</Code> for electron-updater, a JSON for Squirrel) naming the version, the
                file and its sha512. Served over HTTPS from a server you control.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="One state at a time">
                a second check while downloading must do nothing. A guard on the state stops two downloads and two
                installs racing each other.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Verify before install">
                compare the file’s sha512 with the feed, and on Windows and macOS also check the code signature. A size
                check proves nothing.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Fail back to idle">
                a cut download, a bad hash or a missing feed leaves the running version alone and tries again later.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Use a maintained updater (electron-updater, update.electronjs.org, Squirrel) instead of writing the download and install yourself.',
                'Serve the feed and the files over HTTPS only, and sign your builds: macOS refuses unsigned updates and Windows warns about them.',
                'Install only a file whose sha512 (and signature) matches what you published.',
                'Guard the checker so a timer and a menu click can’t start two downloads.',
                'Compare versions with a semver library, never as strings.',
                'Install on quit or on an explicit “Restart now”, and remember that rolling back means publishing a higher version.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="The feed is the target">
                Whoever can change the feed decides what every user installs. Protect the server and the publish step as
                carefully as the signing key. Compare{' '}
                <LessonLink course="ship" slug="rollback">
                  Rollback
                </LessonLink>{' '}
                in the Shipping course: a desktop app can’t be rolled back from the server alone.
              </Trap>
              <Trap title="Users stay on old versions">
                Some users never quit the app, some block updates, some are offline for weeks. The server your app talks
                to must keep working with versions you shipped months ago.
              </Trap>
              <Trap title="Data written by the new version">
                After an update, userData holds data the new version wrote. If you ever ship an older build again, it has
                to read that data: see{' '}
                <LessonLink course="electron" slug="where-data-lives">
                  Where data lives
                </LessonLink>
                .
              </Trap>
              <Trap title="What the console shows">
                The sample is a real Electron 39 app modelling an updater: the update server is a local http server on
                127.0.0.1, the installer is 64 KB of bytes, and the first download is cut off on purpose. Nothing is
                downloaded from the internet or installed.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this pull request? It verifies a download by checking that its size matches the feed. What do the two checks say about a swapped file of the same length?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. Anyone who can change the bytes can keep the length. Only the hash (and the code signature) ties the file to what you published. Install nothing that fails the sha512 check."
              />
              <Quiz
                filename="predict.js"
                question="The hourly check and a menu click start at the same moment. How many downloads happen, without and with the guard?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Without the guard both calls download. With it, the first call sets the state to downloading before it awaits, so the second sees it isn't idle and returns. The check and the state change must happen in the same synchronous step."
              />
              <Quiz
                filename="predict.js"
                question="The app runs 1.9.0 and the feed says 1.10.0. Is it newer, compared as strings and as numbers?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="As strings, '1.10.0' is smaller because '1' sorts before '9' at the third character, so the app would never update past 1.9. Compare each part as a number, or use the semver package."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
