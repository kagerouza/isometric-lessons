import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function VariablesAndEnvironmentLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="variables-and-environment.sh"
        steps={steps}
        outputTitle="terminal"
        legend={[
          { swatch: 'bg-stack', label: 'the line in focus' },
          { swatch: 'bg-macro', label: 'a variable at rest' },
          { swatch: 'bg-micro', label: 'arrived where it was meant to' },
          { swatch: 'bg-webapi', label: 'missing, or changed only in a copy' },
          { swatch: 'bg-neutral', label: 'unset or gone' },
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
              Every process has its own <Term>environment</Term>: a list of <Code>NAME=value</Code> strings it was
              started with. When bash starts a program, the program gets a <em>copy</em> of the exported variables, and
              that is the only thing that crosses. Nothing ever travels back up: a child can’t change its parent’s
              variables, folder or anything else.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="Shell variable">
                <Code>NAME=ana</Code> lives inside this bash process only. Children don’t see it.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Exported">
                <Code>export NAME</Code> puts it in the environment, so every child started afterwards gets a copy.{' '}
                <Code>MODE=dev cmd</Code> exports for that one command only.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="A copy, one way">
                the child can change its copy, <Code>cd</Code> or <Code>export</Code> as much as it likes. When it exits
                all of that is gone.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="source runs in place">
                <Code>source file</Code> (or <Code>. file</Code>) runs the lines in the current shell, so its{' '}
                <Code>cd</Code> and <Code>export</Code> stick.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'A program only sees exported variables. If a child can’t see a value, check export first (env | grep NAME shows what is exported).',
                'Running a script (bash x.sh, ./x.sh) starts a child: its cd and export never reach your shell. Use source for setup files meant to change your shell.',
                'Every CI step and every line in a Makefile recipe usually runs in a new shell. Pass values through files or the CI system’s own mechanism, not through export in an earlier step.',
                'Parentheses and pipes start subshells too: variables set inside ( ) or in a | while loop are gone afterwards.',
                'Use NAME=value cmd for settings that apply to one command; it keeps your shell clean.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="The pipe-into-while loop">
                <Code>cmd | while read …; do count=$((count+1)); done</Code> runs the loop in a subshell, so{' '}
                <Code>count</Code> is back to 0 afterwards. Feed the loop with <Code>{'done < <(cmd)'}</Code> or a file
                instead, so it runs in your shell.
              </Trap>
              <Trap title="Secrets in the environment are visible">
                Exported variables are inherited by every child, including tools you didn’t write, and on Linux a
                process’s environment can be read from <Code>/proc/&lt;pid&gt;/environ</Code> by the same user. Pass a
                secret only to the program that needs it, and never print <Code>env</Code> in CI logs.
              </Trap>
              <Trap title="sudo starts with a clean environment">
                <Code>sudo cmd</Code> resets most of the environment by default (<Code>env_reset</Code>), so a variable
                you exported is missing for the command. <Code>sudo NAME=value cmd</Code> or <Code>sudo -E</Code> keeps
                it, if the sudo rules allow.
              </Trap>
              <Trap title="What the terminal shows">
                Each script runs with bash on real Linux (Ubuntu on GitHub Actions) in a fresh, empty folder called{' '}
                <Code>w</Code>. <Code>bash -c '…'</Code> is the simplest child process: a new bash running one line. The
                token is a made-up placeholder.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.sh"
                question="Would you approve this CI change? Each step runs in its own shell, as in most CI systems. What do the tests see?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. Step 1 sourced the file into its own bash, which then exited. Step 2 is a new process that never had API_URL. Source the file in the same step that runs the tests, or set the variable in the CI system’s env settings."
              />
              <Quiz
                filename="predict.sh"
                question="One change in parentheses, one in braces. What is X after each?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="( ) runs its commands in a subshell, a child process, so X=2 changes only the child’s copy. { } groups commands in the current shell, so X=3 sticks."
              />
              <Quiz
                filename="predict.sh"
                question="The loop runs three times. What does the last line print?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="Each part of a pipeline runs in its own process, so the while loop counted inside a subshell. When the pipeline ended, that copy of count was thrown away and the parent still has 0."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
