import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function RateLimitingLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="rate-limiting.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'the guess, as it arrived' },
          { swatch: 'bg-macro', label: 'tokens in the bucket / the clock' },
          { swatch: 'bg-micro', label: 'refused by the limiter' },
          { swatch: 'bg-webapi', label: 'the password found' },
          { swatch: 'bg-neutral', label: 'wrong guess / empty slot' },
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
              A login endpoint answers one question, is this the password, as fast as you can ask it. Online guessing
              turns that into a search, and a leaked-password list makes the search short. A <Term>rate limit</Term>{' '}
              doesn’t make a guess wrong; it makes guessing slow, so the attack runs into hours or years and something
              else (an alert, a lockout email, a second factor) has time to act. The sample simulates the attack on a
              fake clock: the guesses and the refills are computed, nothing sleeps.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="Token bucket">
                each key has up to <Code>size</Code> tokens and earns <Code>perMin</Code> back per minute; a request
                spends one or is refused. Bursts of normal use fit; sustained guessing doesn’t.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Pick the keys">
                per account stops many guesses at one user. Per IP (and per network) stops one common password tried at
                many users, called <Term>password spraying</Term>. Use both; they stop different attacks.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Shared, atomic counters">
                a <Code>Map</Code> lives in one process. With several servers, keep counters where they all see them
                and update them in one statement, or each server gives the attacker its own allowance (
                <LessonLink course="conc" slug="read-modify-write">read-modify-write</LessonLink> explains why the
                update must be atomic).
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Limit every endpoint that checks a secret: login, password reset, OTP and 2FA codes, API keys, invite links.',
                'Limit per account and per IP; a limit on only one of them leaves the other attack open.',
                'Check the limit before the expensive work (the password hash), so refusals stay cheap.',
                'Answer refusals with 429 and Retry-After; don’t reveal whether the account exists.',
                'Keep counters in a shared store with atomic updates when more than one process serves logins.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Hard lockouts are a weapon">
                Locking an account for a day after 5 failures lets anyone lock out anyone. Prefer slowing down, a
                CAPTCHA, or a notice to the owner over a hard lock.
              </Trap>
              <Trap title="Which IP?">
                Behind a proxy, <Code>req.socket.remoteAddress</Code> is the proxy’s. Read <Code>X-Forwarded-For</Code>{' '}
                only from proxies you trust, or every client picks its own IP.
              </Trap>
              <Trap title="The fast path that skips the limit">
                A second route (an API login, a mobile endpoint, GraphQL batching many logins in one request) with its
                own check and no limit undoes the first. Limit the check, not the URL.
              </Trap>
              <Trap title="What the console shows">
                Plain Node on a fake clock: the attacker sends a guess every 100 ms of simulated time and the bucket
                refills by the simulated minutes passed. The third quiz runs on PostgreSQL 18 in a fresh database.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this login limit? The attacker tries one password against 1000 accounts."
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. Every account’s bucket is fresh, so all 1000 tries go through in 100 simulated seconds. With a common password, some of those accounts open. Add a bucket per IP (and watch failures across accounts), not only per account."
              />
              <Quiz
                filename="predict.js"
                question="Two servers behind a load balancer, each with its own 5-try limiter. How many tries get through?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Each process has its own Map, so ana gets 5 tries per server: 10 in all, and more servers means more tries. Keep the counter in a store every server shares."
              />
              <Quiz
                filename="predict.js"
                question="A shared counter in PostgreSQL, eight requests at once. How many are allowed?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="The upsert increments and returns the new count in one statement, and concurrent upserts on the same key wait for each other, so the counts are 1 to 8 with no repeats. Exactly 5 are allowed. A read, then a separate write, would let several requests see the same count."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
