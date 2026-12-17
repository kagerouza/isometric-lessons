import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function PathTraversalLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="path-traversal.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'the input, as it arrived' },
          { swatch: 'bg-macro', label: 'path or command the developer wrote' },
          { swatch: 'bg-micro', label: 'a plain name / used as intended' },
          { swatch: 'bg-webapi', label: 'input that moved the path or ran / leaked' },
          { swatch: 'bg-neutral', label: 'cancelled by .. / untouched' },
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
              A file path and a shell command look like plain strings, but something splits them into parts before
              using them. The file system reads <Code>/</Code> as a separator and <Code>..</Code> as “go up”; a shell
              reads spaces, <Code>&amp;&amp;</Code>, <Code>;</Code>, <Code>|</Code> and quotes. If a request supplies
              some of the text, it can supply those parts too: <Term>path traversal</Term> walks out of the folder you
              meant, <Term>command injection</Term> adds a command you never wrote. Same idea as{' '}
              <LessonLink course="sec" slug="sql-injection">SQL injection</LessonLink>, different parser.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="Joined and trusted">
                <Code>path.join(root, name)</Code> applies every <Code>..</Code> in the name, and{' '}
                <Code>{'execSync(`… ${name}`)'}</Code> lets a shell split the name into commands.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Resolved and checked">
                <Code>path.resolve(root, name)</Code> gives the final absolute path; accept it only if it starts with{' '}
                <Code>root + path.sep</Code>. Check after decoding and resolving, never the raw input.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="No shell at all">
                <Code>execFile</Code> / <Code>spawn</Code> with an array start the program directly; each item is one
                argument, whatever characters it holds.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Never use a client-supplied name as a path as is. Better: store files under ids you generate and look the id up.',
                'If a name must become a path, resolve it, then check it starts with the folder plus a separator.',
                'Check the value you finally use: after decodeURIComponent, after resolve, after any normalising.',
                'Run programs with execFile or spawn and an argument array. Avoid exec, execSync and shell: true with input in them.',
                'An argument can still be an option: a name like --output=x reaches the program as a flag. Put -- before user values where the program supports it.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Absolute names">
                <Code>path.resolve(root, '/etc/passwd')</Code> ignores root completely, and on Windows so does a name
                like <Code>C:\x</Code>. The prefix check catches both; a check for <Code>..</Code> alone does not.
              </Trap>
              <Trap title="Symlinks">
                A symlink inside the folder can point outside it, and the prefix check sees only the link’s path. If
                users can create links, compare <Code>fs.realpathSync</Code> results instead.
              </Trap>
              <Trap title="Static file middleware">
                <Code>express.static</Code> and similar already resolve and contain paths. The hole appears in the
                hand-written route next to it: <Code>res.sendFile(req.query.file)</Code>.
              </Trap>
              <Trap title="What the console shows">
                The sample runs on Node 26.15 against a temp folder it creates and deletes. On Windows the shell is
                cmd.exe; sh splits <Code>&amp;&amp;</Code> the same way. The injected command only prints a word.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this? The download resolves the name and checks it starts with root."
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. files-old/db.bak resolves to …/files-old/db.bak, and that string does start with …/files, because the check compares characters, not folders. Add the separator: startsWith(root + path.sep)."
              />
              <Quiz
                filename="predict.js"
                question="The same absolute name, joined and resolved. What is printed?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="join() glues segments together, so a leading / is just a separator. resolve() works like cd: an absolute segment starts over, and root is dropped. A resolve-based check catches it; code that resolves without checking hands over any absolute path."
              />
              <Quiz
                filename="predict.js"
                question="The check looks for .. before the name is decoded. What is printed?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="%2e%2e contains no literal dots, so the check passes; decoding then turns it into .., and join() walks up to /srv. Decode first and check the final path, or better, look files up by an id."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
