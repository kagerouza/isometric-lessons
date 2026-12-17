import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function SourceMapsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="source-maps.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'segment in focus' },
          { swatch: 'bg-macro', label: 'mapping data' },
          { swatch: 'bg-micro', label: 'your source line' },
          { swatch: 'bg-webapi', label: 'where the bundle threw' },
          { swatch: 'bg-neutral', label: 'bundle text, or ruled out' },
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
              A <Term>source map</Term> is a lookup table from positions in the code that runs to positions in the
              code you wrote. The bundler writes one <Term>segment</Term> for each token it can trace back. Tools
              that show you a stack trace take each frame’s line and column, find the segment that starts at or
              before it, and print the original file, line, column and name instead.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="mappings">
                lines separated by <Code>;</Code>, segments by <Code>,</Code>. A segment has 1, 4 or 5 numbers:
                generated column, source index, source line, source column, name index.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Base64 VLQ">
                each number is base64 digits of 5 bits, low bits first, with a “more” bit; the lowest bit of the
                value is its sign. Every number is a delta from the previous segment.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Who uses it">
                browser DevTools load it from the <Code>sourceMappingURL</Code> comment; Node does with{' '}
                <Code>--enable-source-maps</Code>; error trackers need the <Code>.map</Code> uploaded for each release.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'A trace pointing at line 1 of a .min.js file means the source map was not applied. Fix that before reading anything else.',
                'The map must come from the exact same build as the code. A stale map points at real-looking but wrong lines.',
                'The lookup takes the last segment that starts at or before the column, never the first.',
                'In Node, turn on --enable-source-maps (or process.setSourceMapsEnabled) for compiled TypeScript and bundles.',
                'Upload maps to your error tracker per release instead of serving them publicly if the source is private.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Maps can be found from outside">
                A public <Code>.map</Code> file contains your original source, comments included. Use hidden source
                maps (no comment in the bundle) and give them to your error tracker only.
              </Trap>
              <Trap title="Columns are 0-based in the map">
                Stack traces count columns from 1; segments store them from 0. Mixing them up moves you one token
                left or right, onto a plausible but wrong expression.
              </Trap>
              <Trap title="Names are optional">
                Without the fifth field, a tool can map the position but keeps the minified name, so frames read{' '}
                <Code>at n</Code> instead of <Code>at getName</Code>.
              </Trap>
              <Trap title="What the console shows">
                The sample decodes the map by hand so you can see every number. Columns are printed 1-based, like
                stack traces. Run it with Node 26.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this lookup? What do columns 29 and 36 map to?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="find returns the first segment that starts at or before the column, and segment 1 starts at column 1, so every lookup lands on 1:1. Don't approve it: use findLast (or a binary search for the last match). Then 29 maps to 2:20 and 36 to 4:1."
              />
              <Quiz
                filename="predict.js"
                question="Decode three VLQ values: C, D and gB. What is printed?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="C is 2: no continuation, lowest bit 0, so +1. D is 3: lowest bit 1, so −1. g is 32: continuation set, value 0; B is 1, shifted by 5 bits to 32, and 32 >> 1 is 16."
              />
              <Quiz
                filename="predict.js"
                question="Node's own source map support is on, and the map has names. What does the first frame say?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="With source maps enabled, Node runs the same lookup for each frame: column 29 of the bundle becomes user.js line 2, column 20. Because the segment for n has a name, the frame also gets the original name getName."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
