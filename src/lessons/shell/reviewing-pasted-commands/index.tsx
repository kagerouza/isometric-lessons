import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function ReviewingPastedCommandsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="reviewing-pasted-commands.sh"
        steps={steps}
        outputTitle="terminal"
        legend={[
          { swatch: 'bg-stack', label: 'the input in focus' },
          { swatch: 'bg-macro', label: 'text at rest' },
          { swatch: 'bg-micro', label: 'ran as meant, safe' },
          { swatch: 'bg-webapi', label: 'ran when it shouldn’t, injected, duplicated' },
          { swatch: 'bg-neutral', label: 'never ran' },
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
              A command you paste runs with all your rights: your files, your SSH keys, your cloud credentials. Review
              it like code, because it is. Four shapes come up again and again in READMEs, install guides and
              AI-written answers: piping a download into a shell, <Code>sudo</Code>, <Code>eval</Code>, and lines
              appended to your shell setup. Each one is fine sometimes; the question is what evidence you have.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="curl | sh">
                runs whatever arrives, as it arrives, without a copy on disk. A cut-off download runs half a script;
                a compromised server sends something else. Download, read, then run.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="sudo you don’t need">
                <Code>sudo npm install -g</Code> or <Code>sudo pip install</Code> runs a package’s install scripts as
                root and leaves root-owned files in your folders. Ask why a step needs root; most don’t.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="eval">
                parses its input as shell code a second time. Anything that came from outside (a branch name, a file
                name, a form field) can then run commands.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Edits to ~/.bashrc">
                run in every terminal you open from now on. Check what is added, and that a second run doesn’t add it
                again.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Download an install script to a file, read it (look for sudo, rm, eval, curl and >> ~/), then run that file.',
                'Use bash -n file to check syntax and set -x to see each command as it runs; neither tells you a script is safe.',
                'Don’t accept sudo for package installs into your own folders, and never curl … | sudo sh.',
                'Replace eval with arrays, case statements or "$var" arguments; if you can’t, the input must come from a fixed list.',
                'Scripts that edit config files should check before they append (grep -qxF … || echo … >>), so they are safe to rerun.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="The server can tell">
                A server can see the difference between a browser fetching a script to read and <Code>curl</Code> piping
                it into a shell, and send different content. What you read in the browser is not proof of what runs.
                Download once, then read and run the same file.
              </Trap>
              <Trap title="AI answers are pasted commands too">
                A command from a chat answer has the same rights as any other. Before running it, look up flags you don’t know, such as
                <Code>--force</Code>, <Code>-rf</Code>, <Code>--no-verify</Code> or <Code>chmod -R 777</Code>. Dependency installs carry the same risk as in{' '}
                <LessonLink course="sec" slug="dependencies">dependencies</LessonLink>.
              </Trap>
              <Trap title="Rerunning is normal">
                Installers, setup scripts and CI steps run again after a failure or an update. Anything that appends,
                creates or adds a user must check first, or every rerun piles up another copy.
              </Trap>
              <Trap title="What the terminal shows">
                The script runs with bash on real Linux (Ubuntu on GitHub Actions) in a fresh, empty folder with a
                throwaway HOME. Nothing is downloaded: <Code>install.sh</Code> is a local file standing in for what curl
                would fetch, and its steps only echo. <Code>head -c 40</Code> stands in for a dropped connection.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.sh"
                question="Would you approve this deploy helper? The branch name comes from a chat command. What ends up in the folder?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation={
                  'No. eval runs the branch name as shell code, so "; touch owned.txt" ran too. With a real branch name from a user, that is any command they like. Call deploy "$branch" directly, and check the name against a pattern such as ^[A-Za-z0-9._/-]+$.'
                }
              />
              <Quiz
                filename="predict.sh"
                question="bash -n checks a script without running it. What does it say about this one?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation={
                  'The syntax is fine, so it prints syntax ok. It doesn’t notice that an empty APP_DIR makes the second line rm -rf "/". -n is a parse check, not a review.'
                }
              />
              <Quiz
                filename="predict.sh"
                question="set -x prints each command before it runs. What does the trace show?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="The trace shows commands after expansion, so ls $f appears as ls a b: two arguments. It is the quickest way to see what a pasted line really runs. The trace goes to stderr, so 2>/dev/null on ls doesn’t hide it."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
