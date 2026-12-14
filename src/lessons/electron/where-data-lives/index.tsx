import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function WhereDataLivesLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="where-data-lives.js"
        steps={steps}
        outputTitle="electron"
        legend={[
          { swatch: 'bg-stack', label: 'the write in flight' },
          { swatch: 'bg-macro', label: 'code at rest' },
          { swatch: 'bg-micro', label: 'written / kept' },
          { swatch: 'bg-webapi', label: 'refused or gone' },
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
              An installed app has <Term>two homes</Term>. The code sits in a folder the installer owns: Program Files on
              Windows, <Code>/Applications</Code> on macOS, often packed into a read-only <Code>app.asar</Code> archive,
              and replaced whole by every update. The user’s data sits in <Code>app.getPath('userData')</Code>, a folder
              in their own profile that only they and your app touch. In development both are folders you own, so code
              that mixes them up works until the first real install.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="__dirname">
                where the code is. Read from it (your bundled HTML, icons); never write to it.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="userData">
                settings, databases, caches you want to keep. Electron keeps its own Local Storage and cookies here too.
                Survives updates; removed only if the user uninstalls and chooses to.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="documents, downloads">
                files the user made and expects to find themselves. Ask with a save dialog rather than picking a path.
              </KeyItem>
              <KeyItem swatch="bg-neutral" name="temp">
                scratch files only. The system or a cleanup tool may delete them at any time.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Never write next to __dirname, process.execPath or process.resourcesPath. Treat the app folder as read-only.',
                'Save settings and app data under app.getPath(\'userData\'), and create subfolders with mkdirSync(dir, { recursive: true }) first.',
                'Don’t swallow write errors. A save that fails silently turns into “my settings keep resetting” bug reports.',
                'Keep user documents out of userData: put them where the user chose, or in documents.',
                'Test an installed build as a normal (non-admin) user before release, not only npm start.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="It works as admin">
                On a developer machine you are often an administrator, so even an installed app can write to Program
                Files. Test as a standard user, the way most of your users run it.
              </Trap>
              <Trap title="The name decides the folder">
                userData is named after the app (<Code>productName</Code> or <Code>name</Code> in package.json). Rename
                the app and the next version looks in a new, empty folder: everyone’s settings seem lost. Migrate, or set
                the path explicitly with <Code>app.setPath</Code> before <Code>ready</Code>.
              </Trap>
              <Trap title="Logs and session data">
                <Code>app.getPath('logs')</Code> and <Code>sessionData</Code> live under userData by default (quiz 3), so
                a big cache or log there grows the same folder. Clear what you can rebuild.
              </Trap>
              <Trap title="What the console shows">
                The sample is a real Electron 39 app, but not packaged. It models the read-only install folder with a
                read-only file (on Windows the write fails with EPERM; a real Program Files folder fails with EPERM or
                EACCES) and an update by deleting and recreating that folder. <Code>&lt;app&gt;</Code> and{' '}
                <Code>&lt;userData&gt;</Code> stand for the real paths.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this pull request? Settings live next to the app, and a failed save keeps the defaults so the app never crashes. The user picks light and restarts. Which theme loads?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. Installed, the write fails, the empty catch hides it, and the user's choice is lost on every restart. Save to userData, and at least log a failed save."
              />
              <Quiz
                filename="predict.js"
                question="The app saves a draft into a drafts folder inside userData. What do the two tries print?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="userData exists, but drafts doesn't yet, and writeFileSync never creates folders: ENOENT. Create the folder with mkdirSync and recursive: true, which does nothing if it already exists."
              />
              <Quiz
                filename="predict.js"
                question="Where do sessionData and logs go if you never set them?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="sessionData (cookies, Local Storage, caches) defaults to userData itself, and on Windows logs is a logs folder inside it. Everything your app and Electron keep ends up in one folder in the user's profile."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
