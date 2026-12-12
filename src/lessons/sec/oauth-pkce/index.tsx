import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function OauthPkceLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="oauth-pkce.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'a code or guess in flight' },
          { swatch: 'bg-macro', label: 'held by the server or the app' },
          { swatch: 'bg-micro', label: 'token issued correctly / refused correctly' },
          { swatch: 'bg-webapi', label: 'token for the wrong party / failure' },
          { swatch: 'bg-neutral', label: 'used up' },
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
              In the <Term>authorization code flow</Term> the user logs in at someone else’s server (Google, GitHub,
              your identity provider), which sends the browser back to your app with a short-lived code in the URL.
              Your app exchanges that code for tokens. The weak point is the code: it travels through URLs, so assume it
              can be seen. <Term>PKCE</Term> (Proof Key for Code Exchange) ties the code to the app instance that
              started the login. The app keeps a random verifier, sends only its hash at the start, and must show the
              verifier itself at the end.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="code_verifier">
                32 random bytes, base64url-encoded, kept in the app (memory or the user’s session). It never travels
                until the token request, which goes straight to the server, not through the browser’s address bar.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="code_challenge">
                <Code>base64url(sha256(verifier))</Code> with <Code>code_challenge_method=S256</Code>, sent with the
                login request. Seeing it does not reveal the verifier.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="state">
                a random value stored in the user’s session before the redirect and compared on the callback. It stops
                an attacker from completing their own login inside the victim’s browser.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Use the authorization code flow with PKCE (S256) for every client, server-side apps included; never the implicit flow.',
                'Generate the verifier, state and nonce with crypto.randomBytes, one set per login attempt, and discard them after the callback.',
                'On the callback, compare state with the value in the session before doing anything with the code.',
                'Register exact redirect URIs with the provider; never wildcard or prefix matches.',
                'Prefer a maintained client library (openid-client) over hand-built requests; check the token’s issuer and audience it returns.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="method plain">
                <Code>code_challenge_method=plain</Code> sends the verifier itself as the challenge, so anyone who saw
                the login URL holds it. Always S256.
              </Trap>
              <Trap title="Login CSRF">
                Without a state check, an attacker can send a victim a callback link carrying the attacker’s own code.
                The victim ends up logged in as the attacker, and anything the victim saves next, a card for example, lands in the attacker’s account. The first
                quiz shows it.
              </Trap>
              <Trap title="Tokens in the front end">
                A single-page app that holds refresh tokens is one XSS away from losing them. A backend-for-frontend that
                keeps tokens server-side and gives the browser a session cookie is the safer shape.
              </Trap>
              <Trap title="What the console shows">
                A simulation in one process: <Code>authorize()</Code> and <Code>redeem()</Code> stand in for the
                provider’s /authorize and /token endpoints, and the stolen code for one read from a log or another app.
                Codes and verifiers are random each run and never printed.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this callback? State is skipped because it is optional. What does it print?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. The callback accepts any code, so Mallory’s link logs Ana’s browser into Mallory’s account. Anything Ana saves next goes to Mallory. Compare query.state with session.state and reject a mismatch before exchanging the code."
              />
              <Quiz
                filename="predict.js"
                question="The authorization server checks redirect_uri with startsWith. What is printed?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Both pass: https://app.io.evil.net starts with https://app.io. A code sent there lands on the attacker’s server. Redirect URIs must match exactly, character for character."
              />
              <Quiz
                filename="predict.js"
                question="The same code is redeemed twice. What is printed?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="A code is single-use: the first exchange deletes it, the second finds nothing. That is why a stolen code is a race, and why PKCE matters: without it, the race is all that stands between the attacker and the token."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
