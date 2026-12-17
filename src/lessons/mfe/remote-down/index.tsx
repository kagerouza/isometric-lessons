import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function RemoteDownLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="remote-down.js"
        steps={steps}
        outputTitle="browser"
        legend={[
          { swatch: 'bg-stack', label: 'in play now' },
          { swatch: 'bg-macro', label: 'a file or setting at rest' },
          { swatch: 'bg-micro', label: 'loaded, ran, shown' },
          { swatch: 'bg-webapi', label: 'crossing between the apps, or failed' },
          { swatch: 'bg-neutral', label: 'not used here' },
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
              A remote is another team’s server, and servers go down. What a failure costs depends on how the host
              imports the remote. A <Term>static import</Term> (<Code>import {'{ mount }'} from 'cart/Cart'</Code>)
              makes the remote part of the importing module’s graph: if it can’t load, that module never runs a single
              line, and with it goes everything the module would have drawn. A <Term>dynamic import</Term> (
              <Code>await import('cart/Cart')</Code>) turns the same failure into a rejected promise at one place in the
              code, where you can catch it and draw a fallback. The{' '}
              <LessonLink course="js" slug="es-modules">
                ES modules lesson
              </LessonLink>{' '}
              covers the difference between the two forms.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="Static import">
                the remote loads before the module body runs. Down remote: no body, empty page, an uncaught{' '}
                <Code>RUNTIME-008</Code>.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="import() in try">
                the module draws its own content first; a failure rejects at the <Code>await</Code>.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="The fallback">
                small, local and in the remote’s slot only: a message, a link, or nothing at all.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Recovery">
                the host keeps no memory of the failure across loads. When the remote comes back, the next page load uses
                it, with no host deploy.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The same idea in React">
            <p>
              In a React host, <Code>React.lazy(() =&gt; import('cart/Cart'))</Code> is the dynamic import, and an{' '}
              <Term>error boundary</Term> around it is the catch: when the lazy component’s promise rejects, React throws
              during render and the nearest boundary draws its fallback instead of unmounting the whole tree. Put one
              boundary around each remote, not one around the app, so a failure takes out only that remote’s part. The{' '}
              <LessonLink course="react" slug="forms-error-boundaries">
                error boundaries lesson
              </LessonLink>{' '}
              shows how a boundary catches, and{' '}
              <LessonLink course="react" slug="suspense-use">
                Suspense
              </LessonLink>{' '}
              covers the loading state while the remote is on its way.
            </p>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Load remotes with import() (or React.lazy) and catch the failure where the remote is used.',
                'Draw the host’s own content before awaiting any remote.',
                'Keep each fallback inside the remote’s slot; one boundary per remote, not one for the page.',
                'Log the error, not just the fallback: a catch-all also hides failures that aren’t outages (quiz 2).',
                'Wrapping a call in try does nothing for a static import: the import fails before the try exists.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="An id that matches the remote’s name">
                A webpack remote is a global: <Code>window.cart</Code>. An element with <Code>id="cart"</Code> also
                creates <Code>window.cart</Code>, and the runtime takes the element for the container, then finds no{' '}
                <Code>init</Code> on it (<Code>RUNTIME-002</Code>). The cart is up and the page still shows the fallback.
                Pick federation names that can’t clash with element ids.
              </Trap>
              <Trap title="A slow remote is worse than a dead one">
                A refused connection fails at once, as here. A server that accepts the connection and never answers
                leaves the script loading; the federation SDK gives up after 20 seconds by default, and until then the slot
                shows its loading state. For remotes that matter, race the import against a shorter timeout.
              </Trap>
              <Trap title="What the console shows">
                The apps are built with real webpack 5 and <Code>@module-federation/enhanced</Code>, served by small
                static servers and opened in headless Edge. <Code>stop('cart')</Code> closes the cart’s server and{' '}
                <Code>start('cart')</Code> reopens it; <Code>show</Code> reloads the page and prints what{' '}
                <Code>#root</Code> says.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="The host imports the cart statically, and the cart’s server is down. Does Shop still show?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. bootstrap.js can’t run until 'cart/Cart' has loaded, so its first line, the one that draws Shop, never runs. The whole page is empty because one remote is down."
              />
              <Quiz
                filename="predict.js"
                question="The cart is up. The host renamed its slot to id=&quot;cart&quot;. What does the page show?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The fallback. The element makes window.cart exist, the runtime takes it for the cart’s container, finds no init on it and rejects with RUNTIME-002. The catch hides it as 'unavailable'; only the logged message tells you it isn’t an outage."
              />
              <Quiz
                filename="predict.js"
                question="Would you approve this PR? It wraps mount() in try/catch. What does the page show with the cart down?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="No. The import at the top is still static, so the module fails before the try is ever reached and the page stays empty. The guard has to be around the import itself: await import('cart/Cart') inside the try."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
