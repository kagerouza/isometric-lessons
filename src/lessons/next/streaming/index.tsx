import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function StreamingLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="page.tsx"
        steps={steps}
        outputTitle="next"
        legend={[
          { swatch: 'bg-stack', label: 'rendering now' },
          { swatch: 'bg-webapi', label: 'waiting / on the wire' },
          { swatch: 'bg-micro', label: 'sent / shown in the browser' },
          { swatch: 'bg-neutral', label: 'idle / fallback / hidden' },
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
              A dynamic page is one long HTTP response, not one write. Next sends everything that is ready (layouts,
              the page’s synchronous parts and every Suspense <Term>fallback</Term>) as the first chunk, then keeps the
              connection open. Each boundary whose children finish later is appended to the same response: its RSC
              row, its HTML in a hidden <Code>div</Code>, and a tiny script that moves that HTML into the hole the
              fallback was holding.
            </p>
            <KeyList>
              <KeyItem swatch="bg-micro" name="The shell">
                layout, heading and fallbacks, each fallback wrapped in{' '}
                <Code>{'<!--$?--><template id="B:0">…<!--/$-->'}</Code>. The browser paints it immediately.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Later chunks">
                <Code>{'<div hidden id="S:0">'}</Code> with the real content, then{' '}
                <Code>{'$RC("B:0","S:0")'}</Code>. That swap is plain DOM work and happens before any JavaScript
                bundle has loaded.
              </KeyItem>
              <KeyItem swatch="bg-neutral" name="loading.tsx">
                a Suspense boundary around <Code>page.tsx</Code> that Next adds for you. Same mechanism, one boundary
                for the whole page.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Streaming happens on dynamic routes. A static page waits for everything at build time and has nothing to stream.',
                'The first chunk waits for every component outside a Suspense boundary. Anything slow out there delays the whole page.',
                'A boundary reveals all of its children at once: as late as the slowest one inside it.',
                'Separate boundaries stream independently, in the order their data resolves, not the order they appear.',
                'loading.tsx only shows when the page component itself suspends; inner boundaries handle the rest.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="One slow component outside Suspense blocks everything">
                Leave <Code>{'<News />'}</Code> unwrapped and the response does not even send its status line until
                News is done: ~2 s of blank screen, then the whole page at once. No fallback is ever shown.
              </Trap>
              <Trap title="Content can arrive before it is shown">
                In a boundary with two children, the faster child’s HTML may be streamed early, but the boundary is
                revealed with a single <Code>$RC</Code> once the last child is ready. React also batches reveals that
                land close together (about 300 ms apart) into one paint.
              </Trap>
              <Trap title="Proxies and compression can buffer the stream">
                The demo reads the raw response. A reverse proxy or a buffering compression layer between Next and the
                browser can hold the chunks back and deliver them in one piece, which looks exactly like no streaming.
              </Trap>
              <Trap title="What the console shows">
                Arrival times are rounded (~0 s was 50–60 ms on a warm server). HTML is verbatim but abridged: script
                tags, the inline <Code>$RC</Code> helper and most of the RSC payload are cut, marked with{' '}
                <Code>…</Code>.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="page.tsx"
                question="A loading.tsx and an async page. What arrives first, and when does the rest come?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="Next wraps the page in a Suspense boundary whose fallback is loading.tsx. The page awaits for 1.5 s, so the first chunk carries the layout and the loading fallback; the page’s HTML follows in a hidden div with the swap scripts."
              />
              <Quiz
                filename="page.tsx"
                question="News is no longer inside a Suspense boundary. What happens?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The shell needs every component outside a boundary. News takes 2 s, so nothing (not even the headers) is sent until then. By that time Weather is done too, so it is inlined and its fallback never appears."
              />
              <Quiz
                filename="page.tsx"
                question="Both components share one boundary. What does the browser show at 1.3 s?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="Weather’s HTML is streamed at ~1 s, but into a hidden segment. The boundary is revealed only when every child is ready, so Loading… stays up until News finishes at ~2 s."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
