import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function IdempotencyKeysLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="idempotency-keys.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'request in flight / key that decided' },
          { swatch: 'bg-macro', label: 'waiting, key claimed but pending' },
          { swatch: 'bg-micro', label: 'charged once / response stored' },
          { swatch: 'bg-webapi', label: 'lost response / duplicate charge' },
          { swatch: 'bg-neutral', label: 'idle' },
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
              When a request times out, the client cannot know whether the work happened. Retrying is the only way to
              be sure it happens, so the server has to make a retry harmless. An <Term>idempotency key</Term> is a
              name for one intent (“pay order 42”), chosen by the client and sent with every attempt. The server
              records the key before the side effect and the response after it, and answers every later attempt with
              that same response.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="Claim">
                insert the key with a unique constraint before charging. Exactly one attempt wins the insert; that is
                the check and the act in one step.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Replay">
                an attempt that finds the key with a stored response returns it unchanged: same status, same charge
                id. To the client, a retry looks like the first response arriving late.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="In progress">
                an attempt that finds the key without a response must not charge. Answer 409 and let the client retry
                later, or wait for the first attempt to finish.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'The client creates the key once per intent and reuses it on every retry of that intent.',
                'Claim the key atomically (a primary key or unique index) before the side effect, never with a SELECT first.',
                'Store the full response, including errors you want to replay, and return it unchanged.',
                'A claimed key with no response means in progress: return 409, never do the work a second time.',
                'Remember what the key was used for and reject the same key with a different request (422).',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="A crash between charge and store">
                If the server dies after charging but before storing the response, the key stays pending forever. Give
                pending keys an expiry and ask the provider (with its own idempotency key) what happened before
                charging again.
              </Trap>
              <Trap title="Pass the key on">
                Payment providers accept their own idempotency key. Send yours along, so a retry from your server to
                theirs is safe too.
              </Trap>
              <Trap title="Keys don't last forever">
                Keep them for as long as clients may retry (often 24 hours), then delete them. A key reused after
                cleanup is a new payment.
              </Trap>
              <Trap title="What the console shows">
                The card provider is simulated: <Code>charge()</Code> waits 30 ms and counts. The lost responses are
                simulated by ignoring the result. The table is real PostgreSQL 18; jsonb stores keys sorted, so the
                replayed response prints <Code>charge</Code> before <Code>status</Code>. The claim uses the same idea as{' '}
                <LessonLink course="conc" slug="check-then-act">check-then-act</LessonLink>.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this payOnce()? Two attempts with key k arrive at once."
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. Both SELECTs run before either attempt saves its answer, so both find nothing and both charge. ON CONFLICT on the later insert only stops the second save, not the second charge. Claim the key first, then charge."
              />
              <Quiz
                filename="predict.js"
                question="Client a makes a new key per attempt, client b reuses one. How many charges?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Client a's two attempts carry different keys, so the server sees two payments. Client b's retry carries the same key and is answered from memory. The key must belong to the intent, not to the HTTP request."
              />
              <Quiz
                filename="predict.js"
                question="The same key arrives three times, the last one with a different amount. What is printed?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="The second call is a real retry and gets the stored 201. The third reuses the key for a different request, which is a client bug; replaying the old answer would hide it, so the server refuses with 422."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
