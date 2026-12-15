import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function ProcessesAndChildrenLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="processes-and-children.sh"
        steps={steps}
        outputTitle="terminal"
        legend={[
          { swatch: 'bg-stack', label: 'the process in focus' },
          { swatch: 'bg-macro', label: 'a process or value at rest' },
          { swatch: 'bg-micro', label: 'done, as meant' },
          { swatch: 'bg-webapi', label: 'killed, or a change lost with its process' },
          { swatch: 'bg-neutral', label: 'exited' },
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
              The shell is a process, and almost everything it runs is another process: its <Term>child</Term>. To run a
              program, bash <Term>forks</Term> a copy of itself and the copy replaces itself with the program. Some
              syntax forks too, without running any program: <Code>( … )</Code>, <Code>$( … )</Code>, every part of a
              pipeline, and anything ending in <Code>&amp;</Code>. Each child has its own memory, its own variables and
              its own folder.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="Subshells">
                <Code>( … )</Code> and <Code>$( … )</Code> run in a forked copy. Changes inside vanish when it exits.{' '}
                <Code>$BASHPID</Code> shows the real id; <Code>$$</Code> always shows the script’s.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Pipelines run together">
                every part starts at once, connected by pipes. When a reader exits, the writer is killed by{' '}
                <Code>SIGPIPE</Code> (status 141).
              </KeyItem>
              <KeyItem swatch="bg-micro" name="& and wait">
                <Code>&amp;</Code> starts a job and moves on; <Code>$!</Code> is its id. <Code>wait $!</Code> waits for
                it and returns its status.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Plain wait forgets failures">
                <Code>wait</Code> with no ids waits for all jobs but always returns 0.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Use ( … ) on purpose, to keep a cd or a variable change from leaking out. Use { …; } when the change should stick.',
                'For parallel jobs, save each $! and wait for each id separately, checking every status.',
                'Always wait for (or kill) the background jobs you start before the script ends.',
                'Don’t treat status 141 as a real error when you cut a pipeline short on purpose (yes | head, cmd | head -1); with pipefail it will show up.',
                'Compare process ids, don’t print them: they change every run and every machine.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="$$ in a subshell">
                <Code>$$</Code> is fixed when the script starts, so inside <Code>( … )</Code> or a pipeline it still names
                the parent. Lock files and temp names built from <Code>$$</Code> inside parallel subshells all collide.
                Use <Code>$BASHPID</Code> or <Code>mktemp</Code>.
              </Trap>
              <Trap title="Forks cost time">
                A loop that runs <Code>$(echo …)</Code>, <Code>| cut</Code> or <Code>| grep</Code> for every line forks
                thousands of processes. Bash’s own expansions (<Code>{'${var#prefix}'}</Code>, <Code>[[ … ]]</Code>) do
                the same work without a fork and can be a hundred times faster.
              </Trap>
              <Trap title="Job control is for terminals">
                <Code>fg</Code>, <Code>bg</Code> and Ctrl+Z belong to interactive shells. In a script, use{' '}
                <Code>&amp;</Code>, <Code>$!</Code>, <Code>wait</Code> and <Code>kill</Code>.
              </Trap>
              <Trap title="What the terminal shows">
                Each script runs with bash on real Linux (Ubuntu on GitHub Actions) in a fresh, empty folder called{' '}
                <Code>w</Code>. Process ids change every run, so the sample compares them instead of printing them. The
                job sleeps 0.1 s so it clearly finishes after the parent’s next line.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.sh"
                question="Would you approve this build script? The web build fails. Does the script notice?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. wait with no ids returns 0 no matter how the jobs ended, so the failed web build ships. Save each id (build web & web=$!) and check wait $web and wait $api one by one."
              />
              <Quiz
                filename="predict.sh"
                question="The cd happens inside parentheses. Where is the shell afterwards?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The subshell changed its own folder and printed sub, then exited. The parent never moved, so it is still in w. This is a common, deliberate way to run a few commands in another folder."
              />
              <Quiz
                filename="predict.sh"
                question="A three-part pipeline. What does PIPESTATUS hold?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="PIPESTATUS holds every part’s status in order, while $? would only show the last one, 3. It must be read on the next line, before another command replaces it."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
