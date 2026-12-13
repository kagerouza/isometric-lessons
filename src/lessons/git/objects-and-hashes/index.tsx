import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function ObjectsAndHashesLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="objects-and-hashes.sh"
        steps={steps}
        outputTitle="terminal"
        legend={[
          { swatch: 'bg-stack', label: 'being hashed / the object in focus' },
          { swatch: 'bg-macro', label: 'stored in .git/objects' },
          { swatch: 'bg-micro', label: 'a file whose content is stored' },
          { swatch: 'bg-webapi', label: 'changed since it was stored' },
          { swatch: 'bg-neutral', label: 'not stored yet' },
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
              Git is a store of <Term>objects</Term>, each one a file in <Code>.git/objects</Code> named by the SHA-1
              hash of its content. You give it bytes, it gives you back a name, and that name can only ever mean those
              bytes. Everything else (commits, branches, merges) is built on this. The first kind of object is the{' '}
              <Term>blob</Term>: the content of one file, with nothing else attached.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="Content in, name out">
                the name is <Code>sha1("blob " + size + "\0" + content)</Code>. Same content, same name, on every
                machine. <Code>git hash-object</Code> shows the name without storing; <Code>-w</Code> or{' '}
                <Code>git add</Code> stores it.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Stored once">
                two files with the same content are one object. Copying a file into ten folders adds nothing to the
                repository.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="No name, no date">
                a blob doesn’t know what file it came from or when. File names and modes live in trees; authors and
                dates live in commits.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Never edited">
                changing a file makes a new object. The old one stays exactly as it was, which is why history can’t be
                altered quietly and why lost work can usually be found.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Think of git as content stored under its own hash. A commit id, a tree id and a blob id are all the same kind of name.',
                'The same bytes always give the same id. If two ids differ, the bytes differ: line endings, a trailing newline or a BOM count.',
                'git add stores content right away, before any commit. What you added and then changed again is still in .git until garbage collection.',
                'An object is never changed. "Editing history" always means writing new objects and pointing names at them.',
                'Use git cat-file -t, -s and -p to look at any object by its id; a short prefix such as ce01362 works when it is unique.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Line endings change the hash">
                <Code>hello\n</Code> and <Code>hello\r\n</Code> are different bytes, so different blobs. With{' '}
                <Code>core.autocrlf</Code> git may convert endings when it stores a file, so the same file can hash
                differently on two machines. A <Code>.gitattributes</Code> file with <Code>* text=auto</Code> makes it
                consistent for everyone.
              </Trap>
              <Trap title="Added is already stored">
                A password you <Code>git add</Code>ed and then removed before committing is still a loose object in{' '}
                <Code>.git/objects</Code>. It isn’t pushed, because nothing points to it, but it is on disk until{' '}
                <Code>git gc</Code> prunes it.
              </Trap>
              <Trap title="SHA-1 and SHA-256">
                SHA-1 has known collision attacks; git uses a hardened SHA-1 that detects them, and can create
                repositories with <Code>--object-format=sha256</Code>. Hosting support for SHA-256 is still limited,
                so almost every repository you meet uses SHA-1.
              </Trap>
              <Trap title="What the terminal shows">
                The script runs with real git in a fresh temporary folder, with a fixed name and clock so the ids are
                the same every time. Lines starting with <Code>$</Code> are the commands, echoed the way a terminal
                shows them. <Code>sha1sum</Code> output is cut to the hash.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.sh"
                question="Would you approve this pull request note? It says the copies cost three times the space. How many objects does git store?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No, the note is wrong. All three copies and the original have the same bytes, so git stores one blob. Folders and file names go into trees, which are small. Duplicated files cost space in the checkout, not in the repository."
              />
              <Quiz
                filename="predict.sh"
                question="Two files look the same in an editor. How many different blob ids does hash-object print?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Two. The Windows file ends in \r\n, one byte more, so the content and its hash differ. This is how a whole file shows as changed when only its line endings did."
              />
              <Quiz
                filename="predict.sh"
                question="notes.txt is added three times with different content and never committed. How many objects are in .git/objects?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="Three. Each git add stored that version as a blob straight away. Only the last one is staged; the other two are unreachable, and git gc deletes them after a grace period."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
