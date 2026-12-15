import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function PermissionsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="permissions.sh"
        steps={steps}
        outputTitle="terminal"
        legend={[
          { swatch: 'bg-stack', label: 'the command or file in focus' },
          { swatch: 'bg-macro', label: 'a mode or rule at rest' },
          { swatch: 'bg-micro', label: 'allowed, or the right mode' },
          { swatch: 'bg-webapi', label: 'denied, or open to everyone' },
          { swatch: 'bg-neutral', label: 'not used' },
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
              Every file carries nine bits: read, write and execute (<Code>rwx</Code>) for its <Term>owner</Term>, its{' '}
              <Term>group</Term> and <Term>others</Term>. When a process opens or runs a file, the kernel picks the one
              triplet that applies to it (owner if it owns the file, else group, else others) and checks that triplet
              only. New files get their bits from a default minus the <Term>umask</Term>.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="Three triplets">
                <Code>-rwxr-xr-x</Code>: a type letter (<Code>-</Code> file, <Code>d</Code> folder,{' '}
                <Code>l</Code> link), then owner, group, others. In octal each triplet is r=4 + w=2 + x=1, so this is
                755.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="x means different things">
                on a file, x lets the kernel run it (<Code>./deploy.sh</Code>). On a folder, x lets you enter it and
                reach the files inside; r only lets you list the names.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="The umask">
                files start from 666, folders from 777, and the umask’s bits are removed. 022 gives 644 and 755; 077
                gives 600 and 700.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Too open is a hole">
                write for others on a script, a config or a folder on PATH lets any account on the machine change what
                you run next.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'A script that says Permission denied needs chmod +x (or to be run as bash script.sh). It never needs 777.',
                'Keys, tokens and .env files: 600, owned by the account that reads them. Folders that hold them: 700.',
                'Set umask 077 at the top of a script that creates secrets, so they are never readable, not even for a moment.',
                'Write mode strings with stat -c "%A %n" or ls -l, and octal with stat -c %a, instead of guessing from memory.',
                'In a review, treat chmod -R 777, chmod 666 on config, and sudo to work around a mode as red flags: find which account needs which bit.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="root skips the read and write checks">
                The superuser ignores r and w bits (it still needs at least one x to run a file). A script that works
                under <Code>sudo</Code> and fails without it usually has a mode problem, not a bug.
              </Trap>
              <Trap title="Git keeps only the x bit">
                Git stores a file as 644 or 755 and nothing else. A script committed from Windows has no x bit unless
                you run <Code>git update-index --chmod=+x script.sh</Code>, which is why it fails in Linux CI with
                Permission denied.
              </Trap>
              <Trap title="Windows and Git Bash">
                NTFS has no rwx bits. In Git Bash <Code>chmod</Code> does nothing and <Code>stat</Code> guesses the mode
                from the file name, so permission problems only appear once the script reaches Linux.
              </Trap>
              <Trap title="What the terminal shows">
                Each script runs with bash on real Linux (Ubuntu on GitHub Actions) as an ordinary user, not root, in a
                fresh, empty folder. Errors show the script as <Code>script.sh</Code>. The key is fake.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.sh"
                question="Would you approve this CI fix? What modes do the script and the .env file end up with?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. The job only needed chmod +x app/run.sh. -R 777 also made the secrets file readable and writable by every account on the runner or server, and the script writable by anyone."
              />
              <Quiz
                filename="predict.sh"
                question="umask 027. What modes do the new file and folder get?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="027 removes write from the group and everything from others. The file starts at 666 and becomes 640; the folder starts at 777 and becomes 750."
              />
              <Quiz
                filename="predict.sh"
                question="The folder has r but no x. What do ls and cat print?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="r on a folder lets you read the list of names, so ls prints note.txt. Opening a file inside needs x on the folder, so cat is refused even though the file itself is readable."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
