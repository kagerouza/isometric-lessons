import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function RequestJourneyLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="page.tsx"
        steps={steps}
        outputTitle="next"
        legend={[
          { swatch: 'bg-stack', label: 'running now' },
          { swatch: 'bg-micro', label: 'sent / hydrated' },
          { swatch: 'bg-webapi', label: 'network, dynamic route' },
          { swatch: 'bg-macro', label: 'prerendered' },
          { swatch: 'bg-neutral', label: 'idle, not interactive' },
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
              A first visit is <Term>one document request</Term> that comes back as two things in one body: HTML to
              paint now, and the <Term>RSC payload</Term> inlined as <Code>self.__next_f.push</Code> scripts so React
              can take over without asking the server again. Every later <Code>{'<Link>'}</Code> click is a{' '}
              <Term>payload-only request</Term>: <Code>RSC: 1</Code> in, <Code>text/x-component</Code> out, and only the
              segments the browser lacks are rendered.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="Proxy">
                runs before routing on every request its matcher accepts, documents and RSC fetches alike. Static
                chunks are usually excluded.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Server render">
                layouts and the page for the matched path, as Server Components. Client components become references
                in the payload and plain markup in the HTML.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Hydration">
                React reads the payload rows, loads only the client chunks they point to, and attaches to the existing
                DOM. Server components never run in the browser.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'proxy.ts runs first, before a route is matched, for every path its matcher accepts.',
                'The route table from next build decides the next move: ○ serves a prerendered file, ƒ renders now.',
                'A document request gets HTML with the RSC payload inlined at the end; there is no second fetch for it.',
                'Hydration rebuilds the tree from the payload. Only "use client" modules ship as component code.',
                'A <Link> navigation sends RSC: 1 plus the router state tree and receives text/x-component. Shared layouts are not rendered again.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="A proxy without a matcher sees everything">
                Drop the <Code>matcher</Code> from this sample and the terminal fills with{' '}
                <Code>proxy GET /_next/static/chunks/….js</Code>, one per chunk, plus <Code>/favicon.ico</Code>. Keep
                expensive work out of proxy or exclude static paths.
              </Trap>
              <Trap title="Logs in a layout are not per navigation">
                <Code>render RootLayout</Code> printed for the document request and not for the click. Code that must
                run on every navigation does not belong in a shared layout.
              </Trap>
              <Trap title="Prefetches hit your proxy">
                The two <Code>proxy GET /about</Code> lines before the click came from prefetches. Counting proxy calls
                as page views overcounts; the <Code>Next-Router-Prefetch: 1</Code> header tells them apart.
              </Trap>
              <Trap title="Values in this console vary per build">
                The <Code>_rsc</Code> query, chunk file names and module ids such as <Code>62836</Code> change between
                builds; they are trimmed to <Code>…</Code> here. The headless browser also logged a 404 for{' '}
                <Code>/favicon.ico</Code>, left out.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="page.tsx"
                question="Make About static. What does the server print?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation={quizzes[0].explanation}
              />
              <Quiz
                filename="page.tsx"
                question="Reload on /about: which components render?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation={quizzes[1].explanation}
              />
              <Quiz
                filename="terminal"
                question="An RSC request without the router: what comes back?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation={quizzes[2].explanation}
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
