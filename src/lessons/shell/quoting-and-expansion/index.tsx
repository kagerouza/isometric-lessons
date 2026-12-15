import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function QuotingAndExpansionLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="quoting-and-expansion.sh"
        steps={steps}
        outputTitle="terminal"
        legend={[
          { swatch: 'bg-stack', label: 'the line in focus' },
          { swatch: 'bg-macro', label: 'a variable or file at rest' },
          { swatch: 'bg-micro', label: 'one word, as you meant it' },
          { swatch: 'bg-webapi', label: 'split, globbed or dangerous' },
          { swatch: 'bg-neutral', label: 'kept literal' },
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
              A command never sees the line you typed. Bash reads it first and rewrites it: it replaces{' '}
              <Code>$variables</Code>, then cuts the result into words (<Term>word splitting</Term>), then turns
              patterns like <Code>*.log</Code> into matching file names (<Term>globbing</Term>). Only the words that
              come out, its <Term>argv</Term>, reach the command. Quotes are instructions to bash about which of those
              steps to skip.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="Unquoted: split and globbed">
                <Code>$f</Code> is replaced, split on spaces, tabs and newlines, and every piece that looks like a
                pattern is globbed. A file name with a space becomes two arguments.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Double quotes: one word">
                <Code>"$f"</Code> is replaced but never split or globbed. This is what you want almost every time you
                use a variable.
              </KeyItem>
              <KeyItem swatch="bg-neutral" name="Single quotes: nothing happens">
                <Code>'$f'</Code> is the two characters <Code>$f</Code>. Nothing inside single quotes is special.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Guard what you delete">
                quoting keeps words together, but it can’t make an empty value safe. <Code>{'${DIR:?msg}'}</Code> stops
                the command when <Code>DIR</Code> is empty or unset.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Put double quotes around every variable and command substitution: "$f", "$(pwd)", "$@". Leave them off only when you want splitting, and say so in a comment.',
                'Loop over files with a glob (for f in *), never over $(ls): ls output is split on spaces like any other text.',
                'Guard any path you delete, move or overwrite: rm -rf "${DIR:?}/build". set -u also helps, but only for unset variables, not empty ones.',
                'A glob with no match stays as the literal pattern (*.csv). Check that the file exists, or use shopt -s nullglob so it disappears.',
                'Pass arguments on with "$@" (each one kept whole), not $* or $@ unquoted.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="The real-world rm -rf /">
                This exact bug has wiped machines: an install script ran <Code>rm -rf "$STEAMROOT/"*</Code> with an
                empty <Code>STEAMROOT</Code> and deleted every file the user could delete. Modern <Code>rm</Code> refuses a bare{' '}
                <Code>/</Code> without <Code>--no-preserve-root</Code>, but <Code>/*</Code> and{' '}
                <Code>$HOME/$EMPTY</Code> get no such protection.
              </Trap>
              <Trap title="set -u is not enough">
                <Code>set -u</Code> stops a script that uses an <em>unset</em> variable. <Code>DIR=</Code> is set, just
                empty, so <Code>set -u</Code> lets it through. <Code>{'${DIR:?}'}</Code> catches both.
              </Trap>
              <Trap title="IFS decides where to split">
                Splitting happens on the characters in <Code>IFS</Code>: space, tab and newline by default. Scripts that
                change <Code>IFS</Code> to split on commas also change how every unquoted variable after it splits.
              </Trap>
              <Trap title="What the terminal shows">
                Each script runs with bash on real Linux (Ubuntu on GitHub Actions) in a fresh, empty folder.{' '}
                <Code>args</Code> stands in for any command: it prints every word it receives in brackets, so nothing is
                ever deleted. Errors show the script as <Code>script.sh</Code>.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.sh"
                question="Would you approve this deploy step? deploy.env is missing on the build machine. What does rm receive?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation={
                  'No. With deploy.env missing, both variables are empty, so "$APP_ROOT/$BUILD" is just /. The quotes keep it one word, which doesn’t help. Fail early instead: "${APP_ROOT:?}/${BUILD:?}", and don’t hide the source error with 2>/dev/null.'
                }
              />
              <Quiz
                filename="predict.sh"
                question="One file, two loops. What does each loop print?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="$(ls) is unquoted text, so it is split on the space: two words. The glob * hands bash the file names directly, and they are never split. Loop over globs, not over ls."
              />
              <Quiz
                filename="predict.sh"
                question="The folder is empty. How many words does count receive each time?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="A glob that matches nothing stays as the literal pattern, so count receives *.csv. With nullglob on, a pattern with no match disappears instead. A loop over *.csv would otherwise run once with a file that doesn’t exist."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
