import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function TlsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="tls.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'message or certificate in focus' },
          { swatch: 'bg-macro', label: 'in flight on the connection' },
          { swatch: 'bg-micro', label: 'trusted, verified, session keys' },
          { swatch: 'bg-webapi', label: 'rejected certificate' },
          { swatch: 'bg-neutral', label: 'received or at rest' },
          { swatch: 'border-2 border-webapi bg-transparent', label: 'where the handshake stops' },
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
              <Term>TLS</Term> wraps a TCP connection before any HTTP is sent. In one round trip the two sides agree on
              a version and a <Term>cipher suite</Term>, exchange <Term>key shares</Term> from which both compute the
              same <Term>session keys</Term>, and the server proves who it is with a <Term>certificate</Term> and a
              signature only its private key can make. The client then checks two things: that the certificate chains up
              to an authority it trusts, and that it names the host it asked for. Only then does data flow, encrypted.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="certificate">
                a public key plus names (subjectAltName) plus an issuer’s signature. Self-signed means issuer and subject
                are the same, so nothing outside vouches for it.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="trust store">
                the authorities the client accepts. Node bundles Mozilla’s list; the <Code>ca</Code> option replaces it
                for one connection, <Code>NODE_EXTRA_CA_CERTS</Code> adds to it for the whole process.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="session keys">
                derived on both sides from an ephemeral Diffie-Hellman exchange. They are never sent, and a stolen
                private key later cannot decrypt recorded traffic (forward secrecy).
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'TLS 1.3 needs one round trip before encrypted data; TLS 1.2 needed two. Resumed sessions can send data in the first flight (0-RTT).',
                'authorized is true only if the chain reaches a trusted CA. The host name check (subjectAltName) is separate and fails with ERR_TLS_CERT_ALTNAME_INVALID.',
                'Connecting by IP address checks the certificate for that IP, not for a DNS name. localhost and 127.0.0.1 are different names.',
                'ALPN picks the application protocol inside the handshake: the server takes the first entry of its own list that the client also offers. That is how HTTP/2 is negotiated.',
                'The certificate is public. Only the private key must stay secret; whoever holds it can be that server.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="rejectUnauthorized: false switches off identity">
                The connection is still encrypted, but to anyone: a machine in the middle can present its own
                certificate and read everything. Trust the specific certificate with <Code>ca</Code> instead, even in
                development.
              </Trap>
              <Trap title="ca replaces, it does not add">
                Passing <Code>ca</Code> means only those certificates are trusted, so the same client can no longer
                reach public sites. To add a company root for the whole process, use <Code>NODE_EXTRA_CA_CERTS</Code>.
              </Trap>
              <Trap title="The sample shells out to openssl">
                Node can make key pairs (<Code>crypto.generateKeyPairSync</Code>) but has no API that writes an X.509
                certificate, so the sample calls openssl, which ships with Git for Windows, macOS and Linux. Each run
                makes a new certificate; nothing printed depends on its bytes.
              </Trap>
              <Trap title="Cipher names depend on the build">
                TLS_AES_256_GCM_SHA384 is what this Node and OpenSSL pick between themselves. Another pair of builds may
                agree on TLS_CHACHA20_POLY1305_SHA256 or TLS_AES_128_GCM_SHA256; all three are TLS 1.3 suites.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="The client trusts the certificate but connects to 127.0.0.1 instead of localhost. What is printed?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="The signature checks out, because ca trusts this certificate. But the certificate only names DNS:localhost, and the client asked for the IP address 127.0.0.1. Trust and name are two separate checks, and the name check fails."
              />
              <Quiz
                filename="predict.js"
                question="The client turns off rejectUnauthorized and trusts nothing extra. What is printed?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The handshake completes and the data arrives, but authorized is false and authorizationError says why. With rejectUnauthorized: false the check still runs; its result is just ignored unless your code reads it."
              />
              <Quiz
                filename="predict.js"
                question="The client caps the version at TLS 1.2 and lists http/1.1 before h2. The server lists h2 first. What is printed?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="maxVersion stops the client from offering TLS 1.3, so both sides settle on TLS 1.2. For ALPN the server decides: it walks its own list and picks the first protocol the client also offers, which is h2."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
