import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function MinimalEnvironmentLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="minimal-environment.sh"
        steps={steps}
        outputTitle="terminal"
        legend={[
          { swatch: 'bg-stack', label: 'the line being run' },
          { swatch: 'bg-macro', label: 'a variable or setting' },
          { swatch: 'bg-micro', label: 'found, ran as meant' },
          { swatch: 'bg-webapi', label: 'missing, not found, wrong' },
          { swatch: 'bg-neutral', label: 'cleared, not loaded' },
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
              Your terminal is a rich <Term>environment</Term>: a long PATH, variables exported by you and your profile,
              aliases and functions, bash itself. cron, systemd, CI runners and Docker entrypoints start your command
              fresh, with only what they set. A script that "works on my machine" often works because of something in
              that environment it never mentions.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="PATH is short">
                cron uses <Code>/usr/bin:/bin</Code>. Tools in <Code>/usr/local/bin</Code>, <Code>~/bin</Code> or a
                version manager’s folder aren’t found by name.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Your variables don’t travel">
                exports pass only from a process to its children. cron and CI were never children of your terminal, so
                nothing you exported there reaches them.
              </KeyItem>
              <KeyItem swatch="bg-neutral" name="No profile, maybe no bash">
                no <Code>~/.bashrc</Code> or <Code>~/.profile</Code> is read. cron lines run with <Code>/bin/sh</Code>,
                dash on Debian and Ubuntu, so <Code>[[</Code>, arrays and <Code>source</Code> are missing.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Say what the job needs">
                full paths, <Code>#!/usr/bin/env bash</Code> or an explicit <Code>bash script.sh</Code>, and an env
                file the job loads itself.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Test a job the way it will run: env -i PATH=/usr/bin:/bin HOME="$HOME" sh -c \'your line\'.',
                'In a crontab, call a script by its full path and let the script set PATH itself on its first lines.',
                'Give every bash script a #!/usr/bin/env bash line and run it as a program, not with sh script.sh.',
                'Load configuration explicitly (set -a; . /etc/app.env; set +a) or through the service manager (systemd EnvironmentFile=), never from your shell profile.',
                'Send a job’s output somewhere you will read: a log file or the journal. A cron error that nobody reads is a silent failure.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="% in a crontab line">
                cron turns an unescaped <Code>%</Code> into a newline, so <Code>{"date +%F"}</Code> in a crontab line
                breaks. Escape it as <Code>\%</Code>, or move the line into a script.
              </Trap>
              <Trap title="CI is a fresh machine too">
                A CI runner has its own PATH and no files from your laptop: a secret, an <Code>.env</Code> or a global
                tool you forgot to declare fails there first. Fail early when config is missing, as in{' '}
                <LessonLink course="ship" slug="config-fails-late">config that fails late</LessonLink>.
              </Trap>
              <Trap title="Locale and time zone">
                A minimal environment often has no <Code>LANG</Code> and the time zone UTC. Sorting, date parsing and
                non-ASCII file names can behave differently than in your terminal.
              </Trap>
              <Trap title="What the terminal shows">
                The script runs with bash on real Linux (Ubuntu on GitHub Actions), where <Code>/bin/sh</Code> is dash.
                The <Code>cron</Code> function starts each line the way cron does: <Code>env -i</Code>, then the few
                variables cron sets, then <Code>sh -c</Code>. Git Bash on Windows hides the dash errors, because its sh
                is bash.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.sh"
                question="Would you approve this cron job? It worked in the author’s terminal. What happens when cron runs it?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. backup was found through a PATH entry the author exported in their terminal. cron’s PATH is /usr/bin:/bin, so sh can’t find it and exits 127, every five minutes. Use the full path in the crontab line."
              />
              <Quiz
                filename="predict.sh"
                question="env -i clears every variable. What does bash print?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="HOME and USER are gone; nothing sets them back. TERM shows dumb because bash fills in TERM=dumb itself when it is missing. Don’t read that as a real terminal."
              />
              <Quiz
                filename="predict.sh"
                question="A bash array in a line run by sh. What is printed?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="dash reads the whole line before running any of it and fails on the ( of the array, so even echo start never runs. Exit 2 is a syntax error. Put the code in a bash script with a #! line."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
