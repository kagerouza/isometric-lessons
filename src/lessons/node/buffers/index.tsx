import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function BuffersLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="buffers.js"
        outputTitle="node"
        steps={steps}
        legend={[
          { swatch: 'bg-stack', label: 'this line looks here' },
          { swatch: 'bg-neutral', label: 'byte / char' },
          { swatch: 'bg-macro', label: 'held by decoder' },
          { swatch: 'bg-micro', label: 'decoded' },
          { swatch: 'border-2 border-webapi bg-transparent', label: 'broken (U+FFFD)' },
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
              A <Term>Buffer</Term> is a fixed-size run of bytes, each a number from 0 to 255, stored outside the
              JavaScript heap. It has no idea what the bytes mean. Text only exists once you pick an{' '}
              <Term>encoding</Term> to read them with, and in UTF-8 one character takes one to four bytes. Anything that
              cuts bytes into pieces (a file read, a socket, a stream) can cut a character in half.
            </p>
            <KeyList>
              <KeyItem swatch="bg-neutral" name="Bytes">
                what a Buffer holds and what <Code>buf.length</Code> counts. Index it and you get numbers.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Characters">
                what you get after decoding. <Code>string.length</Code> counts UTF-16 code units, which is neither bytes
                nor always characters (😀 is 2).
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Decoder pocket">
                <Code>StringDecoder</Code> and <Code>TextDecoder</Code> with <Code>{'{ stream: true }'}</Code> keep the
                bytes of an unfinished character until the next chunk arrives.
              </KeyItem>
              <KeyItem swatch="border-2 border-webapi bg-transparent" name="U+FFFD">
                the replacement character �. A decoder writes it for bytes that don’t form a valid character. The
                original bytes are gone from the string.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                <>
                  <Code>Buffer.from(str)</Code> encodes with UTF-8 unless you name another encoding;{' '}
                  <Code>buf.toString()</Code> decodes with UTF-8 the same way.
                </>,
                'UTF-8 lead bytes say how long the character is: 0xxxxxxx one byte, 110xxxxx two, 1110xxxx three, 11110xxx four. Continuation bytes start with 10.',
                <>
                  <Code>buf.length</Code> and <Code>Buffer.byteLength(str)</Code> are byte counts. Use them for
                  Content-Length, file offsets and protocol framing, never <Code>str.length</Code>.
                </>,
                <>
                  <Code>subarray</Code> (and the deprecated <Code>slice</Code>) return a view of the same memory. Writing
                  to the view writes to the original. Use <Code>Buffer.from(buf)</Code> for a copy.
                </>,
                'Decode chunked text with something that carries state across chunks: StringDecoder, TextDecoder with stream: true, or stream.setEncoding(\'utf8\'), which uses a StringDecoder for you.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title={<>chunk.toString() in a 'data' handler</>}>
                <Code>body += chunk.toString()</Code> works in every test with ASCII and breaks in production the day a
                chunk boundary lands inside é or an emoji. Collect the buffers and call <Code>Buffer.concat</Code> once,
                or call <Code>setEncoding('utf8')</Code> on the stream.
              </Trap>
              <Trap title="� in your data is permanent">
                Once a string holds U+FFFD, the original bytes are lost. Joining the broken pieces doesn’t repair them:
                one € cut in two became three replacement characters above.
              </Trap>
              <Trap title="Buffer.allocUnsafe is really unsafe">
                It skips zero-filling, so the memory can still hold old data from your process, such as another
                request’s body. Use it only when you overwrite every byte before reading; otherwise use{' '}
                <Code>Buffer.alloc</Code>.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="Length and byte length: what does this print?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="The string has 6 code units for 'naïve ' plus 2 for the emoji, which is a surrogate pair: 8. In UTF-8, ï takes 2 bytes and 😀 takes 4, so the six other characters plus 2 plus 4 make 11 bytes."
              />
              <Quiz
                question="A streaming TextDecoder: where does the | land?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="ü is c3 bc. The first decode call gets only c3; with stream: true it returns '' and keeps c3. The bar is appended, then the second call finishes ü and adds the !."
              />
              <Quiz
                question="subarray and memory: what does this print?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="subarray doesn’t copy. head is a window onto the first byte of buf, so writing 0x62 ('b') through it changes buf too."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
