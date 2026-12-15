import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function PathLookupLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="path-lookup.sh"
        steps={steps}
        outputTitle="terminal"
        legend={[
          { swatch: 'bg-stack', label: 'the command in focus' },
          { swatch: 'bg-macro', label: 'a place bash can look' },
          { swatch: 'bg-micro', label: 'the program that runs' },
          { swatch: 'bg-webapi', label: 'shadowing, stale or missing' },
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
              When the first word of a line has no slash in it, bash has to decide what it means. It checks, in order:
              an <Term>alias</Term>, a <Term>function</Term>, a <Term>builtin</Term> (like <Code>cd</Code> or{' '}
              <Code>echo</Code>), its own <Term>hash table</Term> of paths it found before, and finally each folder in{' '}
              <Code>PATH</Code>, left to right. The first match wins and the search stops.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="Aliases and functions first">
                anything defined in your shell, including from <Code>~/.bashrc</Code> or a sourced tool, beats every
                program on disk.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="PATH, left to right">
                the first folder holding an executable with that name wins. Folders added at the front (version
                managers, <Code>node_modules/.bin</Code>) take over.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="The hash table">
                bash remembers each program’s full path after the first lookup, and goes straight there next time, even
                if the file has gone. <Code>hash -r</Code> clears it.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Ask, don’t guess">
                <Code>type -a name</Code> lists every match in order, <Code>type -t</Code> names the kind,{' '}
                <Code>command -v</Code> prints what would run.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'When the wrong version runs, run type -a name before anything else: the first line is the one that runs.',
                'Add folders to PATH, never replace it: PATH="$PWD/tools:$PATH". Without :$PATH every normal command disappears.',
                'Put a folder at the front only if you trust everything in it. Anything writable by others that sits early in PATH can shadow ls or git.',
                'In scripts that must call the real program, use command name (skips aliases and functions) or a full path.',
                'After installing or removing a program in the same shell, run hash -r if the old one still answers.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="An empty entry means the current folder">
                <Code>PATH=":/usr/bin"</Code>, a trailing colon or <Code>::</Code> in the middle adds the current
                folder to the search. Run a command inside a downloaded folder and its own <Code>ls</Code> could run
                instead of yours.
              </Trap>
              <Trap title="Version managers work by going first">
                nvm, pyenv and asdf put their own folder (or a shim) at the front of PATH. A script run by cron or CI
                doesn’t load them, so it finds the system version: see the lesson on minimal environments.
              </Trap>
              <Trap title="which isn’t bash">
                <Code>which</Code> is a separate program: it searches PATH but knows nothing about aliases, functions or
                the hash table, so it can name a file that isn’t what bash will run. Prefer <Code>type</Code>.
              </Trap>
              <Trap title="What the terminal shows">
                Each script runs with bash on real Linux (Ubuntu on GitHub Actions) in a fresh, empty folder; paths
                inside it print as <Code>~/…</Code>. The two node programs are tiny scripts that print where they
                live. <Code>type -a</Code> is cut to two lines because the third is the machine’s own node.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.sh"
                question="Would you approve this CI change? What does the next ls do?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. PATH was replaced, not extended, so the only folder bash searches is the empty tools folder, and every ordinary command is gone. Exit 127 means command not found. Write PATH=&quot;$PWD/tools:$PATH&quot;."
              />
              <Quiz
                filename="predict.sh"
                question="A function shares its name with a program. What do the three lines print?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The function wins over the program, so plain ls prints my ls. command ls skips functions and runs the real ls. type -t still reports function, because that’s what the name means in this shell."
              />
              <Quiz
                filename="predict.sh"
                question="What kind of thing is each name?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="cd has to be a builtin: a separate program could only change its own folder, not your shell’s. echo is a builtin for speed, though /usr/bin/echo exists too. grep is a file found in PATH."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
