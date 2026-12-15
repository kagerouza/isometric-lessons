import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function ExitCodesLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="exit-codes.sh"
        steps={steps}
        outputTitle="terminal"
        legend={[
          { swatch: 'bg-stack', label: 'the command in focus' },
          { swatch: 'bg-macro', label: 'a status at rest' },
          { swatch: 'bg-micro', label: 'success, or handled as meant' },
          { swatch: 'bg-webapi', label: 'a failure, lost or ignored' },
          { swatch: 'bg-neutral', label: 'skipped' },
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
              Every command ends by handing back one number, its <Term>exit status</Term>: 0 for success, 1 to 255 for
              some kind of failure. bash keeps the last one in <Code>$?</Code>, and every way a script makes decisions
              (<Code>&amp;&amp;</Code>, <Code>||</Code>, <Code>if</Code>, <Code>set -e</Code>) looks at that number and
              nothing else. Output on the screen means nothing to them.
            </p>
            <KeyList>
              <KeyItem swatch="bg-micro" name="0 is success">
                the opposite of most languages: in a shell, 0 is true. Common codes: 1 general failure, 2 misuse, 126
                not executable, 127 not found, 128 + n killed by signal n.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="$? is overwritten">
                each command replaces it, even <Code>echo</Code>. Read it on the very next line or save it.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="A pipe is its last command">
                unless <Code>set -o pipefail</Code> is on. <Code>{'${PIPESTATUS[@]}'}</Code> holds every part’s status.
              </KeyItem>
              <KeyItem swatch="bg-neutral" name="set -e has holes">
                it’s ignored inside conditions, before <Code>&amp;&amp;</Code> or <Code>||</Code>, and in a function
                called from one of those places.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Start scripts with set -euo pipefail, and still check the commands that matter explicitly.',
                'Read $? on the line right after the command, or save it: cmd; rc=$?.',
                'Never write local x=$(cmd) or export x=$(cmd) when you need cmd’s status: the status of local or export replaces it. Declare first, assign on the next line.',
                'Return a non-zero status from your own scripts and functions on failure (exit 1, return 1), and print the reason to stderr.',
                'Exit codes only go up to 255: exit 256 becomes 0. Keep your own codes small.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="cmd | tee log hides the failure">
                The pipe returns tee’s status, which is 0 if it could write the log. CI then marks a failing step green.
                Use <Code>set -o pipefail</Code>, or check <Code>{'${PIPESTATUS[0]}'}</Code>.
              </Trap>
              <Trap title="grep returns 1 for no match">
                Under <Code>set -e</Code>, a <Code>grep</Code> that finds nothing stops the script, though nothing went
                wrong. Write <Code>grep … || true</Code> when no match is fine, and say so.
              </Trap>
              <Trap title="set -e in a function called from a condition">
                If a function is called as <Code>f || handle</Code> or in an <Code>if</Code>, <Code>set -e</Code> is off
                for the whole function body, so a failure in its middle is ignored. This surprises people writing helper
                functions for scripts.
              </Trap>
              <Trap title="What the terminal shows">
                Each script runs with bash on real Linux (Ubuntu on GitHub Actions) in a fresh, empty folder.{' '}
                <Code>(exit 1)</Code> at the end is the checker reporting how the whole script ended.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.sh"
                question="Would you approve this deploy step? The tests fail. Does the deploy run?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. The pipe’s status is tee’s, and tee wrote the log fine, so && sees 0 and deploys over failing tests. Add set -o pipefail at the top, or check ${PIPESTATUS[0]}."
              />
              <Quiz
                filename="predict.sh"
                question="Both functions run a failing command substitution. What status does each print?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="In f, $? is the status of local, which succeeded at creating the variable, so the failure is lost. In g, the assignment on its own line keeps the status of the command substitution: 1."
              />
              <Quiz
                filename="predict.sh"
                question="Two child shells exit with these codes. What does the parent see?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="An exit status is one byte, so it is taken modulo 256. exit 256 arrives as 0, which reads as success. Keep exit codes between 0 and 125; higher ones have special meanings."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
