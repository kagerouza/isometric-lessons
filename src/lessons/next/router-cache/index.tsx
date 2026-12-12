import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function RouterCacheLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="layout.tsx"
        steps={steps}
        outputTitle="next"
        legend={[
          { swatch: 'bg-stack', label: 'rendering / in focus' },
          { swatch: 'bg-macro', label: 'static / prefetched' },
          { swatch: 'bg-micro', label: 'in the browser / fresh' },
          { swatch: 'bg-webapi', label: 'dynamic / network' },
          { swatch: 'bg-neutral', label: 'tree only' },
        ]}
        az={{ steps: az.steps, legend: az.legend }}
        renderScene={(step, i) => <Scene step={step} stepIndex={i} />}
      />

      {lang === 'az' ? (
        <az.ArticleAz />
      ) : (
        <Article>
          <Section title="The mental model">
            <p>
              After the first HTML load, the browser keeps a <Term>router cache</Term>: RSC payloads for route segments,
              keyed by URL. A <Code>&lt;Link&gt;</Code> fills it ahead of time (prefetch), a click reads from it, and
              only what is missing goes to the server as an RSC request. The new segments are then merged into the tree
              that is already mounted, so the layouts both pages share are never torn down.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="Prefetched, static">
                for a ○ route the prefetch brings every segment (<Code>/_tree</Code>, then <Code>__PAGE__</Code>), so the
                click makes no request at all.
              </KeyItem>
              <KeyItem swatch="bg-neutral" name="Tree only, dynamic">
                for a ƒ route the default prefetch brings only the route tree and the head. The click still has to ask
                the server to render.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="In the browser">
                the mounted tree. Soft navigation swaps the page segment and keeps layout state; a reload or a plain{' '}
                <Code>&lt;a&gt;</Code> throws all of it away.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'A Link prefetches when it enters the viewport, in production builds. Links below the fold wait until they are scrolled into view.',
                'A soft navigation is a fetch with rsc: 1 (and the current tree in next-router-state-tree). The answer is text/x-component, never HTML.',
                'Segments above the change (shared layouts and their client components) stay mounted with their state; only the changed segment is replaced.',
                'Back and forward reuse what the router cache holds; they made no request in this lesson, even for the dynamic page.',
                'A new Link navigation to a dynamic page fetches it again by default. Static prefetches are reused.',
                'router.refresh() refetches the current route from the server, clears prefetched entries, and keeps client state.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Prefetching is a production thing">
                Under <Code>next dev</Code> links are not prefetched in the viewport, so navigation looks slower and the
                Network tab differs. Check prefetching with <Code>next build</Code> and <Code>next start</Code>.
              </Trap>
              <Trap title="Stale dynamic data on back">
                Back showed the live page with its old timestamp. If a page must be current every time it is shown, call{' '}
                <Code>router.refresh()</Code> or fetch on the client. The reuse window for Link navigations to dynamic pages
                is <Code>experimental.staleTimes.dynamic</Code>: with it set to 30, the second click to live made no request.
              </Trap>
              <Trap title="State lives where the component lives">
                Move <Code>Counter</Code> from the layout into each page and it resets on every navigation, because the
                page segment is the part that is replaced. Put state that should survive in a shared layout.
              </Trap>
            </Traps>
            <p className="mt-6 text-sm text-muted">
              Output: <Code>_rsc=…</Code> replaces the per-request hash and <Code>&lt;T1&gt;</Code>…
              <Code>&lt;T4&gt;</Code> replace the timestamps. A 404 for <Code>/favicon.ico</Code> is left out.
            </p>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="layout.tsx"
                question="Counter now lives in each page, not in the layout. What does it show at the end, and how often did it mount?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="The page segment is what a navigation replaces, so each page's Counter is a new component: it unmounts when you leave and mounts fresh at 0 when you come back."
              />
              <Quiz
                filename="page.tsx"
                question="A dynamic page with prefetch={true}. When does the server log, and what does the click send?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="prefetch={true} asks for the full route, not just the tree, so the server renders the dynamic page as soon as the link is visible. The click is then served from the router cache."
              />
              <Quiz
                filename="layout.tsx"
                question="The nav uses plain <a> tags. On /q/a, click the counter 3 times, then B. What happens?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="A plain anchor is a browser navigation: a new HTML document, a new React root and an empty router cache. Nothing is prefetched and no state survives, even in the shared layout."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
