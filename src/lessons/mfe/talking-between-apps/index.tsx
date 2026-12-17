import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function TalkingBetweenAppsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="talking-between-apps.js"
        steps={steps}
        outputTitle="browser"
        legend={[
          { swatch: 'bg-stack', label: 'in play now' },
          { swatch: 'bg-macro', label: 'a file or setting at rest' },
          { swatch: 'bg-micro', label: 'loaded, ran, shown' },
          { swatch: 'bg-webapi', label: 'crossing between the apps' },
          { swatch: 'bg-neutral', label: 'not shipped by this app' },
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
              Apps on one page need to tell each other things: who is signed in, that an item was added. Every channel
              you pick is a <Term>contract</Term> between two teams that release separately, and nothing checks it at
              build time: the host and the cart are compiled apart, so a renamed field fails in the browser. Pick each
              channel by how much it ties the two releases together.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="Props (host → remote)">
                <Code>mount(el, {'{ user }'})</Code>. Direct and explicit, but the host must know the remote’s signature,
                and data only flows down. A rename on either side shows up as <Code>undefined</Code> (quiz 1).
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Events (anyone → anyone)">
                <Code>new CustomEvent('cart:add')</Code> on <Code>window</Code>. The loosest tie: only a name and the
                detail’s shape. But an event is a moment, not a value: whoever listens late misses it (quiz 2).
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Shared store">
                one module instance both apps import, shared as a singleton. State survives for late readers, at the price
                of the tightest tie: the same module, the same shape, and a host that provides it.
              </KeyItem>
              <KeyItem swatch="bg-neutral" name="import: false">
                the remote ships no copy of the store and relies on the host’s. Without it, the cart would bundle its own
                and nobody would notice until the numbers disagree (quiz 3).
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="Choosing">
            <p>
              Use props for what the host knows and the remote needs at mount: the user, the locale, a base path (as in
              the{' '}
              <LessonLink course="mfe" slug="routing-across-apps">
                routing lesson
              </LessonLink>
              ). Use events for things that happened, where the sender shouldn’t care who reacts. Reach for a shared store
              only for state several apps must read at any time, and keep it tiny and versioned like a public package. A
              common pairing is the one in the sample: the store holds the value, the event says when it changed. Event
              names live in one namespace for the whole page, so prefix them with the team’s name; how{' '}
              <Code>CustomEvent</Code> travels is in the{' '}
              <LessonLink course="web" slug="dom-events">
                DOM events lesson
              </LessonLink>
              .
            </p>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Pass data down as props; treat the mount signature as a public API and change it like one.',
                'Announce things that happened with namespaced events (cart:add), and never rely on a late listener seeing them.',
                'Keep anything a late reader needs in state, not only in events.',
                'Share a store only as a singleton the host provides, with import: false in remotes.',
                'Keep every channel small: the fewer fields cross, the less two releases depend on each other.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="A store copy builds and runs">
                Importing <Code>./store.js</Code> instead of <Code>store</Code> gives the remote its own instance. Both
                builds succeed, the page loads, events still fire; only the values are wrong (quiz 3).
              </Trap>
              <Trap title="Mount order decides who hears what">
                The cart can fire an event during <Code>mount</Code>, before the host has added its listener. Add
                listeners first, or have late readers read the store instead of waiting for an event (quiz 2).
              </Trap>
              <Trap title="What the console shows">
                The apps are built with real webpack 5 and <Code>@module-federation/enhanced</Code>, served by small
                static servers and opened in headless Edge. The driver clicks the cart’s button twice, then reads the
                button and the host’s badge.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="The cart team renames the prop user to name and deploys. The host is unchanged. What does the button say?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="The host still passes { user }, so name is undefined and the template prints it. No build failed and nothing was thrown: props are a contract that only the two teams’ discipline enforces."
              />
              <Quiz
                filename="predict.js"
                question="The cart restores 2 items and fires cart:add during mount. The host listens after mount. What is the badge?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="0. The event fired before the listener existed, and events aren’t replayed. The store does hold 2; a host that read store.count after mounting would show it."
              />
              <Quiz
                filename="predict.js"
                question="Would you approve this PR? The cart ships its own store.js so it can run alone. Two clicks, then?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="No. The cart now bumps its own copy; the host’s listener reads the host’s store, which is still 0. The event arrives, the numbers disagree, and nothing errors. Keep the store shared, with import: false in the cart."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
