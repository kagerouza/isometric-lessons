import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function SessionsJwtLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="sessions-jwt.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'the claims, as sent' },
          { swatch: 'bg-macro', label: 'the header, the key, the server’s check' },
          { swatch: 'bg-micro', label: 'signature / verified / refused correctly' },
          { swatch: 'bg-webapi', label: 'forged / trusted without checking' },
          { swatch: 'bg-neutral', label: 'expired' },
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
              After login the server must recognise the user on every request. A <Term>session id</Term> is a random
              string pointing at a record the server keeps: to log someone out, delete the record. A{' '}
              <Term>JWT</Term> carries the claims itself (who, what role, until when) plus a signature, so the server
              needs no record, only the key. That makes the signature everything: a JWT is readable by anyone, and the
              only thing that stops a client from editing it is that the server checks the signature, the algorithm and
              the expiry on every request.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="header.payload.signature">
                two base64url-encoded JSON objects and a MAC (HS256: HMAC-SHA256 with a shared key) or a signature
                (RS256, ES256: a private key signs, a public key verifies). Encoded, not encrypted.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Verify, then trust">
                check the signature with an algorithm you chose, then <Code>exp</Code> (and <Code>iss</Code>,{' '}
                <Code>aud</Code> if you issue tokens for several services). Only then read the claims.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="No revocation">
                a JWT stays valid until it expires, whatever the server learns later. Short expiry plus a refresh
                token stored server-side, or a plain session id, gives you a way to cut someone off.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Use a maintained library (jose, jsonwebtoken) and pass the algorithms you accept explicitly; never let the token’s header choose.',
                'Never call a decode function where you meant verify. Search a diff for decode( near anything that grants access.',
                'Check exp on every request and keep access tokens short-lived (minutes); refresh with a token the server can revoke.',
                'Put only identifiers and roles in the payload: it is readable by anyone who sees the token, including logs and browser extensions.',
                'For a single web app with one backend, a random session id in an HttpOnly, Secure, SameSite cookie is simpler and revocable.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="alg: none">
                The JWT spec defines an unsigned token. A verifier that reads the algorithm from the header accepts it;
                the first quiz shows the result. Fix the algorithm on the server side.
              </Trap>
              <Trap title="RS256 key confusion">
                If a verifier accepts both RS256 and HS256 with the same key variable, an attacker can sign HS256 tokens
                with your public key as the HMAC secret. One algorithm per key.
              </Trap>
              <Trap title="Tokens in localStorage">
                Any script on the page can read localStorage, so one XSS hole hands over the token. An HttpOnly cookie
                keeps it out of JavaScript’s reach (then mind CSRF).
              </Trap>
              <Trap title="What the console shows">
                The sample builds HS256 tokens by hand with <Code>node:crypto</Code> to show the three parts; the clock
                is a fake number of seconds so the expiry is stable. The key is a fake placeholder.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this verifier? It supports every algorithm the token asks for."
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. The header says alg none, so the HS256 branch is skipped and the payload is returned unchecked: anyone is admin. The server must decide the algorithm, and reject anything else."
              />
              <Quiz
                filename="predict.js"
                question="A token was copied from a request log. What does decoding its middle part print?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The claims, in plain JSON, without the key. Logs, proxies and anyone who sees a token can read the email address. Keep personal data out of the payload, and keep tokens out of logs."
              />
              <Quiz
                filename="predict.js"
                question="The user logs out and the server forgets the session. What do the two checks print?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="The signature still verifies: nothing about the token changed, so a stateless check still says ana. Only the server-side record knows about the logout. Revocation needs state: a session store, a denylist, or short expiry."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
