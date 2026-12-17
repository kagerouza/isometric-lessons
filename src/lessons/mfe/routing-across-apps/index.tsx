import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function RoutingAcrossAppsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="routing-across-apps.js"
        steps={steps}
        outputTitle="browser"
        legend={[
          { swatch: 'bg-stack', label: 'in play now' },
          { swatch: 'bg-macro', label: 'a file or setting at rest' },
          { swatch: 'bg-micro', label: 'loaded, ran, shown' },
          { swatch: 'bg-webapi', label: 'crossing between the apps' },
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
              A page has one address bar and one <Term>history</Term> stack, however many teams built it. If every app
              brings its own router, they all read and write that one stack and none of them knows what the others did.
              The working split: the <Term>host owns the URL</Term>. It maps a <Term>path prefix</Term> to each team,
              writes history, and re-renders on <Code>popstate</Code>. Each remote gets the prefix it lives under and the
              rest of the path, reads them, and builds plain links. Remotes never call <Code>pushState</Code>.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="Prefix per team">
                <Code>/cart/*</Code> belongs to the cart team. The host matches only the first segment; what{' '}
                <Code>/cart/42</Code> means is the cart’s business.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Base, passed in">
                the remote builds links from the base it was given, never from a hard-coded <Code>/</Code>. Moving it to
                another prefix is a host change only.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="One writer">
                one click handler and one <Code>pushState</Code> for the page: one click, one history entry.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Deep links">
                the server must answer any app path with the host’s <Code>index.html</Code>, so a reload or a shared link
                lands on the same screen.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="With real routers">
            <p>
              The same split holds with React Router or Vue Router. The host’s router declares <Code>/cart/*</Code> and
              renders the cart there. A remote that wants its own route table gets a router that does not touch history
              by itself: a memory router fed from the host’s location, or the host’s own router passed down, with{' '}
              <Code>basename</Code> set to the prefix. The click interception the host does here by hand is what a
              router’s <Code>Link</Code> does. One listener on the document sees every link because clicks bubble, as the{' '}
              <LessonLink course="web" slug="dom-events">
                DOM events lesson
              </LessonLink>{' '}
              shows.
            </p>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'One app writes history: the host. Remotes render links and let the host navigate.',
                'Give each team a path prefix and pass it to the remote as its base.',
                'Re-render on popstate; the back button changes the URL and nothing else.',
                'Serve the host’s index.html for every app path, or deep links and reloads 404.',
                'Keep URLs the contract between teams: a remote must render any of its paths from a cold start.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="A router kept from the app’s standalone days">
                A remote that started life as its own app often keeps its router. In the page it pushes entries the host
                knows nothing about, so one click can leave two entries and the back button seems to do nothing (quiz 2).
              </Trap>
              <Trap title="Hard-coded paths">
                <Code>href="/42"</Code> works while the cart runs alone at <Code>/</Code>. In the host, the URL leaves
                the cart’s prefix; it still looks fine until someone reloads or shares the link (quiz 1).
              </Trap>
              <Trap title="What the console shows">
                The apps are built with real webpack 5 and <Code>@module-federation/enhanced</Code>, served by small
                static servers that return <Code>index.html</Code> for unknown paths, and opened in headless Edge.{' '}
                <Code>where()</Code> prints the page’s path and its <Code>h2</Code>; the last line counts the requests
                for <Code>/cart</Code> pages the host’s server got.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="The cart hard-codes its links as /42 and /. Click item 42, then reload. What prints?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="The click pushes /42, which isn’t under /cart, so render() returns early and the old cart list stays on screen. After the reload the host sees /42, routes nothing, and the page has no h2 at all."
              />
              <Quiz
                filename="predict.js"
                question="The cart kept its own router, which also calls pushState on click. Where does one back press go?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Nowhere visible. The cart’s handler and the host’s handler each pushed /cart/42, so history holds it twice. One back press only moves to the duplicate entry, and the screen stays the same."
              />
              <Quiz
                filename="predict.js"
                question="Would you approve this PR? It drops the popstate listener. What does the page show after back?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="No. The user’s back button calls history.back() too. The URL returns to /cart/42, but nothing renders, so the page still shows the list: the address bar and the screen disagree."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
