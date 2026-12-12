import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function ScriptLoadingLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="script-loading.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'in focus' },
          { swatch: 'bg-macro', label: 'downloading / waiting to run' },
          { swatch: 'bg-micro', label: 'ran / parsed' },
          { swatch: 'bg-webapi', label: 'parser blocked' },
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
              The HTML <Term>parser</Term> builds the DOM tag by tag. A <Code>&lt;script&gt;</Code> may change what
              comes next (it could call <Code>document.write</Code>), so by default the parser stops at it until the
              script has downloaded and run. <Code>async</Code>, <Code>defer</Code> and <Code>type="module"</Code> are
              promises that it won’t, and they let the parser keep going while the file downloads. They differ in
              when the script runs afterwards.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="Plain script">
                blocks parsing until it is downloaded and run. Runs in document order with other plain scripts.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="defer and module">
                download in parallel, run after parsing finishes, in document order, before{' '}
                <Code>DOMContentLoaded</Code>.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="async">
                downloads in parallel and runs as soon as it arrives, in any order, possibly before or after{' '}
                <Code>DOMContentLoaded</Code>. Delays <Code>load</Code>.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'document.readyState is "loading" while parsing, "interactive" once the DOM is complete, and "complete" at load.',
                'DOMContentLoaded waits for deferred and module scripts; it does not wait for async scripts, images or stylesheets (except stylesheets a script is waiting on).',
                'defer and async only apply to scripts with src. On an inline classic script they are ignored; type="module" inline scripts are deferred anyway.',
                'Scripts inserted with JavaScript (createElement + append) are async by default. Set s.async = false to keep them in insertion order.',
                'A stylesheet before a plain script delays that script too: the script may read styles, so it waits for the CSS.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="async libraries with dependencies">
                Two async scripts where one needs the other will break whenever the second arrives first. Use defer
                (order kept) or modules with <Code>import</Code>.
              </Trap>
              <Trap title="A plain script also hides the next tags">
                In this sample the async script runs after inline 2 even though its file is ready instantly: the
                parser only meets its tag after a.js has finished. A plain script delays everything written below it.
              </Trap>
              <Trap title="Waiting for DOMContentLoaded in a deferred script">
                A deferred script already runs after parsing; a <Code>DOMContentLoaded</Code> listener added inside it
                still fires, because the event comes after deferred scripts. One added after the event has fired never
                runs: check <Code>document.readyState</Code> first.
              </Trap>
              <Trap title="What the console shows">
                The server holds <Code>a.js</Code> for 200 ms and answers the rest at once, so the order is the same on
                every run. Each script logs <Code>document.readyState</Code> at the moment it runs.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="The async script takes 300 ms, the deferred one comes at once. In what order do things happen?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="c is deferred: it runs once parsing is done, then DOMContentLoaded fires without waiting for the async b. b arrives later and runs in the interactive state, and load waits for it."
              />
              <Quiz
                filename="predict.js"
                question="Script 1 takes 200 ms, script 2 comes at once. Each is loaded once with defer and once with async."
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="async runs whatever arrives first, so async 2 runs right away. The deferred pair waits for parsing and keeps document order, so defer 1 runs before defer 2 even though 2 arrived first. async 1 is last because its file is the slowest."
              />
              <Quiz
                filename="predict.js"
                question="Scripts added from JavaScript: first plain, then with s.async = false. What is logged?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="Inserted scripts are async by default, so the fast one runs first. With async = false they run in insertion order, so slow waits for its download and fast runs after it."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
