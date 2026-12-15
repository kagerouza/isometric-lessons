import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function BrowserStorageLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="browser-storage.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'in focus this step' },
          { swatch: 'bg-macro', label: 'stored in the browser' },
          { swatch: 'bg-micro', label: 'delivered, read back intact' },
          { swatch: 'bg-webapi', label: 'data lost on the way in' },
          { swatch: 'bg-neutral', label: 'idle, hidden from JS' },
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
              The browser keeps several stores per <Term>origin</Term> (scheme + host + port). They differ in three
              ways that decide which one you want: is the API synchronous, what can a value be, and who else sees it,
              other tabs or the server?
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="localStorage and sessionStorage">
                synchronous key → string maps. Every value goes through <Code>String()</Code>. About 5 MB per origin.
                localStorage is shared by every tab of the origin and survives restarts; sessionStorage belongs to one
                tab and its same-origin frames, and ends with the tab. Writes to localStorage fire a{' '}
                <Code>storage</Code> event in the other windows only.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="IndexedDB">
                an asynchronous database of object stores. Values are structured clones (Date, Map, Blob, typed
                arrays), every read and write happens in a transaction, and the quota is a share of the disk, not a few
                megabytes.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Cookies">
                small (about 4 KB each) and the only store the server sees: the browser attaches them to matching
                requests. <Code>document.cookie</Code> is a string API over the jar, and HttpOnly cookies are not in it.
                Their attributes are covered in{' '}
                <LessonLink course="web" slug="cookies">
                  Cookies and sessions
                </LessonLink>
                .
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'JSON.stringify on the way into localStorage, JSON.parse (in a try) on the way out; a missing key is null, not undefined.',
                'localStorage blocks the main thread on every call. Keep it to small settings; put anything big or frequent in IndexedDB.',
                'IndexedDB transactions commit as soon as no request is pending. Don’t await anything else (fetch, setTimeout) in the middle of one.',
                'Session tokens belong in HttpOnly cookies: any script on the page, injected ones included, can read localStorage.',
                'Everything here is per origin: http://localhost:3000 and http://localhost:5173 have separate storage.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="The storage event skips the writer">
                It exists so other tabs can sync (log out everywhere, update a cart badge). Code that relies on it in
                the same tab never runs. The sample uses a same-origin iframe as the second tab: headless Edge blocks
                the popup a real second tab would need, and the event reaches frames the same way.
              </Trap>
              <Trap title="sessionStorage is copied, not shared">
                A tab opened from yours with window.open starts with a copy of your sessionStorage, then the two drift apart. A
                same-origin iframe shares its tab’s sessionStorage outright.
              </Trap>
              <Trap title="Private mode and eviction">
                Storage in a private window is deleted when it closes, and under disk pressure the browser may evict
                IndexedDB data for origins that are not <Code>navigator.storage.persist()</Code>-ed. Treat it as a
                cache of what the server knows.
              </Trap>
              <Trap title="What the sample shows">
                A Node server sends the page and the HttpOnly cookie, then prints the Cookie header of the next request;
                the page runs in headless Edge, served over http://localhost. Output held on five runs.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.html"
                question="A counter in localStorage is incremented, and null is saved for user. What is logged?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="count is stored as the string '1', so += 1 concatenates: '11'. setItem('user', null) stores the string 'null', which is not null. Only a key that was never set reads back as null."
              />
              <Quiz
                filename="predict.html"
                question="Halfway through a readwrite transaction, the code awaits a 10 ms timeout. What is logged?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="A transaction stays active only while its own requests are pending or their callbacks run. During the timeout nothing was pending, so it committed. The second put throws TransactionInactiveError; open a new transaction instead."
              />
              <Quiz
                filename="predict.html"
                question="localStorage gets a 4 MiB string, then a 5 MiB string under the same key. What is logged?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="Edge allows about 5 million characters per origin, keys included. 4 MiB of x fits; 5 MiB plus the key does not, so setItem throws QuotaExceededError and the old 4 MiB value stays."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
