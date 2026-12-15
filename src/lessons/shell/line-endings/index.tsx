import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function LineEndingsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="line-endings.sh"
        steps={steps}
        outputTitle="terminal"
        legend={[
          { swatch: 'bg-stack', label: 'the line or byte in focus' },
          { swatch: 'bg-macro', label: 'bytes or text at rest' },
          { swatch: 'bg-micro', label: 'read as meant, the fix' },
          { swatch: 'bg-webapi', label: 'a hidden \\r or BOM, an error' },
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
              A text file is just bytes. Linux ends each line with one byte, <Code>\n</Code> (LF). Windows uses two,{' '}
              <Code>\r\n</Code> (CRLF). bash splits lines on <Code>\n</Code> only, so a script saved with Windows line
              endings has a stray <Term>carriage return</Term> glued to the end of every line, and it becomes part of
              whatever is there: a value, a command name, the interpreter path. A <Term>BOM</Term> does the same thing
              to the start of the file.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="\r at the end of a line">
                <Code>name=web\r</Code> stores four characters; <Code>ls\r</Code> is a command that doesn’t exist;{' '}
                <Code>#!/bin/bash\r</Code> is an interpreter that doesn’t exist.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="A BOM before #!">
                the three bytes <Code>EF BB BF</Code> come first, so the kernel no longer sees <Code>#!</Code> and won’t
                run the file as a script.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Make bytes visible">
                <Code>cat -A</Code> shows <Code>^M</Code> and <Code>$</Code>, <Code>od -c</Code> shows <Code>\r</Code>,
                and <Code>file</Code> names CRLF or BOM outright.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Fix it at the source">
                convert once with <Code>tr -d '\r'</Code> or <Code>sed -i 's/\r$//'</Code>, then stop it coming back
                with <Code>.gitattributes</Code>.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Commit a .gitattributes with *.sh text eol=lf (and the same for Dockerfiles and other files Linux reads), so Windows checkouts still give scripts LF endings.',
                'When a script fails with $\'\\r\': command not found, bad interpreter with ^M, or a value that’s one character too long, check the line endings before anything else.',
                'Save scripts as UTF-8 without BOM. Set your editor to LF for .sh files.',
                'Use file, cat -A or od -c to look at bytes; an editor will hide exactly the characters that matter.',
                'In a review, a diff where every line of a file changed but nothing looks different is almost always line endings.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="core.autocrlf on Windows">
                With <Code>core.autocrlf=true</Code> git turns LF into CRLF when it checks files out on Windows. A shell
                script copied from there into a Docker image or onto a server carries the <Code>\r</Code> with it,
                unless <Code>.gitattributes</Code> says <Code>eol=lf</Code>.
              </Trap>
              <Trap title="exec format error">
                A container whose entrypoint script has CRLF endings or a BOM fails with <Code>exec format error</Code>{' '}
                or <Code>no such file or directory</Code>, which sends people looking for a missing file. The file is
                there; its first line is wrong.
              </Trap>
              <Trap title="Windows and Git Bash">
                Git Bash quietly accepts <Code>\r\n</Code> scripts, so a script can pass every test on a Windows machine
                and break the first time it runs on Linux.
              </Trap>
              <Trap title="What the terminal shows">
                Each script runs with bash on real Linux (Ubuntu on GitHub Actions) in a fresh, empty folder. Errors
                show the script as <Code>script.sh</Code>. The bom.sh error line really starts with the invisible BOM,
                just as bash printed it.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.sh"
                question="Would you approve this script for the Linux container? What happens when it runs?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. The file has CRLF endings, so the kernel looks for an interpreter called /bin/sh\r. Convert it to LF and add *.sh text eol=lf to .gitattributes so it can’t come back."
              />
              <Quiz
                filename="predict.sh"
                question="env.sh was saved on Windows. Does the comparison match?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="source runs env.sh line by line, so name is web followed by \r: four characters. It never equals web. Config files read by scripts need LF endings too."
              />
              <Quiz
                filename="predict.sh"
                question="Both files show hello in an editor. What do wc and cmp say?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="The Windows file has one byte more, the \r, so the sizes differ and cmp reports them different. Hashes, checksums and tests that compare files will all see that byte."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
