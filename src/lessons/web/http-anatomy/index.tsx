import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function HttpAnatomyLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="http-anatomy.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'line being written or read' },
          { swatch: 'bg-macro', label: 'just crossed the connection' },
          { swatch: 'bg-micro', label: 'delivered to the client' },
          { swatch: 'bg-neutral', label: 'message line' },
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
              An HTTP/1.1 message is <Term>text with framing rules</Term>. A start line, header lines, a blank line,
              then a body. Every line ends in <Code>\r\n</Code>. The only hard part is knowing where the body ends,
              because the connection stays open for the next message: either <Code>Content-Length</Code> says how many
              bytes to read, or <Code>Transfer-Encoding: chunked</Code> sends the body in pieces, each prefixed with its
              size, until a piece of size 0.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="Start line">
                a request says <Code>METHOD path HTTP/1.1</Code>; a response says{' '}
                <Code>HTTP/1.1 code reason</Code>. The reason phrase is decoration: clients act on the code.
              </KeyItem>
              <KeyItem swatch="bg-neutral" name="Headers">
                <Code>name: value</Code>, one per line, names case-insensitive. A blank line ends them. HTTP/1.1
                requires <Code>Host</Code>.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Body framing">
                <Code>Content-Length</Code> when the size is known up front; <Code>chunked</Code> when it is not
                (streaming, server-rendered pages). HTTP/2 and 3 drop this text format for binary frames, but keep the
                same methods, status codes and headers.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Lines end in CRLF (\\r\\n). Two in a row end the headers.',
                'The receiver reads exactly Content-Length bytes of body; anything after that is the next message on the connection.',
                'A chunk is its size in hexadecimal, CRLF, the bytes, CRLF. A chunk of size 0 and a blank line end the body.',
                'Header names are case-insensitive. Node lowercases them in req.headers and keeps the original in req.rawHeaders.',
                'A response with neither Content-Length nor chunked framing ends when the server closes the connection.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="A wrong Content-Length breaks the next request">
                If the length is too short, the leftover bytes are parsed as the start of another message. Mismatched
                framing between a proxy and a server is the root of HTTP request smuggling.
              </Trap>
              <Trap title="Never set both">
                A message with both <Code>Content-Length</Code> and <Code>Transfer-Encoding: chunked</Code> is
                ambiguous; servers must reject or ignore the length. Let your framework choose one.
              </Trap>
              <Trap title="Repeated headers merge">
                Two <Code>X-Note</Code> lines become one value, <Code>a, b</Code>, in Node’s <Code>req.headers</Code>.{' '}
                <Code>Set-Cookie</Code> is the exception: it stays an array, because commas can appear inside a cookie.
              </Trap>
              <Trap title="What the console shows">
                The sample prints each received line between a label and a bar, and writes <Code>(blank)</Code> for an
                empty line. It runs on localhost with real sockets; the port is never printed.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="The request says Content-Length: 3 but sends hello. What does the server read, and what comes back?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="The server reads exactly 3 bytes, hel, as the body. The leftover lo is taken as the start of the next request on the same connection, it is not a valid request line, and the server answers 400 Bad Request and closes the socket."
              />
              <Quiz
                question="A raw server sends two chunks, 3 and a. What does http.get hand you?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="a is hexadecimal for 10, so the second chunk is ten bytes. node:http strips the framing and joins the chunks into one 13-byte body. A chunked response has no Content-Length, so that header is undefined."
              />
              <Quiz
                question="The request writes HOST, X-Note and x-note. What do req.headers and req.rawHeaders show?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="Header names are case-insensitive, so req.headers lowercases them and merges the two x-note lines into a, b. req.rawHeaders keeps every name and value exactly as sent, in order."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
