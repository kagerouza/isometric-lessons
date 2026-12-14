import { LessonPlayer } from '../../../components/LessonPlayer'
import {
  Article,
  Code,
  KeyItem,
  KeyList,
  LessonLink,
  Rules,
  Section,
  Term,
  Trap,
  Traps,
} from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function FeatureFlagsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="feature-flags.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'changing now' },
          { swatch: 'bg-macro', label: 'a server, a flag or data at rest' },
          { swatch: 'bg-micro', label: 'right / compatible' },
          { swatch: 'bg-webapi', label: 'stale flag / unreadable data' },
          { swatch: 'bg-neutral', label: 'flag off' },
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
              A feature flag separates <Term>deploying code</Term> from <Term>turning it on</Term>. The new code ships
              dark, and a value read at run time decides who gets it. That only works if the value is read where the
              decision happens, and if switching it off really returns you to the old state. Code goes back instantly;
              data written while the flag was on does not.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="Read once">
                a flag copied into a variable at startup stops being a flag: flipping it changes nothing until the
                process restarts.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Kill switch">
                a flag around a risky path, kept so you can turn it off in seconds during an incident instead of
                rolling back a deploy.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Tolerant reader">
                the flag decides what is written; readers handle every shape that may already be stored, whatever the
                flag says now.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Stable bucketing">
                <Code>hash(flag + user id) % 100 &lt; percent</Code>: the same user always lands in the same bucket, and
                raising the percentage only adds users.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Read flags where the decision is made, per request or with a short cache. Never copy one into a constant at startup.',
                'Before turning a flag on, check that the code with it off can read everything the flag-on code writes.',
                'Bucket users with a hash of the flag name and user id, never Math.random() per request.',
                'Give every flag an owner and a removal date. Delete the flag and the dead branch once the rollout is done.',
                'Test both sides of a flag in CI, including flag off after data was written with it on.',
                'Keep the cache time of kill switches short, or have the flag service push changes.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="The cache that delays the kill switch">
                Caching flags for minutes protects the flag service, and also means an incident runs for minutes after
                you hit the switch (quiz 2). Decide how fast a kill switch must act and set the cache to match.
              </Trap>
              <Trap title="The same users in every experiment">
                Hashing only the user id puts the same 10% into every rollout at 10% (quiz 3), so one group of users gets
                every new risk at once and results mix. Include the flag name in what you hash.
              </Trap>
              <Trap title="Flags that never die">
                Every flag doubles the paths through the code it guards. Old flags nobody dares to remove turn into
                configuration nobody understands. Removing a flag is part of finishing the feature.
              </Trap>
              <Trap title="What the console shows">
                The flag service is an in-memory object, the two servers are two functions, and the orders table is an
                array. Real flag services (LaunchDarkly, Unleash, OpenFeature providers) add caching and streaming on top
                of the same idea. Data written under a flag needs the same care as a schema change: see{' '}
                <LessonLink course="ship" slug="deploy-order">
                  Migrations and deploy order
                </LessonLink>
                .
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="This rollout gives the new checkout to 50% of requests. Ana loads the page five times. What does she see?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="Each request rolls again, so one user flips between old and new, and a cart started in one checkout may finish in the other. Decide per user with a stable hash, not per request."
              />
              <Quiz
                filename="predict.js"
                question="Would you approve this pull request? It adds a kill switch and caches flags for five minutes. The switch is turned off at 10 s. What does search use?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Not as it is. The cached value lasts until 300 s after the request that filled it, so the broken path keeps running for nearly five minutes after the switch. Use a short cache for kill switches, or let the service push changes."
              />
              <Quiz
                filename="predict.js"
                question="Two experiments each run on 10% of 1000 users. How many users are in both, bucketing by user id only, then by flag name and user id?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="With the user id only, both flags pick exactly the same users: everyone in one is in the other. With the flag name in the hash, the groups are independent, and about 10% of 10% overlap."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
