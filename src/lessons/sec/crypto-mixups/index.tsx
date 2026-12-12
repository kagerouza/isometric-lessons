import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function CryptoMixupsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="crypto-mixups.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'the attacker’s guesses and known text' },
          { swatch: 'bg-macro', label: 'the primitive and the secrets it guards' },
          { swatch: 'bg-micro', label: 'used as designed' },
          { swatch: 'bg-webapi', label: 'misused / leaked' },
          { swatch: 'bg-neutral', label: 'no signal' },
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
              Cryptographic primitives are safe only under their stated conditions: secret randomness, a nonce never
              reused, secrets compared without leaking time, the right tool for the job. Code that breaks one of these
              still runs, still looks random, and still passes every test. The break shows up only when someone
              attacks it. Reviewing crypto code is mostly checking those conditions, not the math.
            </p>
            <KeyList>
              <KeyItem swatch="bg-micro" name="Randomness">
                <Code>crypto.randomBytes</Code>, <Code>randomUUID</Code> and <Code>randomInt</Code> come from the
                operating system’s CSPRNG. <Code>Math.random</Code>, <Code>Date.now()</Code> and hashes of guessable
                inputs are not secrets.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Comparing secrets">
                <Code>===</Code> stops at the first different character, so timing reveals how much of a guess was
                right. <Code>crypto.timingSafeEqual</Code> always reads every byte.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Hash, MAC, encryption">
                a hash (SHA-256) proves nothing about who made the data; an <Term>HMAC</Term> with a secret key does.
                Encryption hides data but, without authentication (CTR, CBC), lets it be changed; AES-GCM does both, as
                long as each IV is used once.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Every token, key, salt, IV and reset code comes from crypto.randomBytes (or randomUUID, randomInt); never Math.random or the time.',
                'Compare secrets, MACs and tokens with crypto.timingSafeEqual on equal-length buffers, or compare their hashes.',
                'To sign data use crypto.createHmac with a secret key, never sha256(secret + data): plain SHA-256 allows length-extension forgeries.',
                'Encrypt with AES-256-GCM (or ChaCha20-Poly1305) and a fresh 12-byte random IV per message, stored with the ciphertext along with the auth tag.',
                'Do not design protocols: use a maintained library or a platform feature (TLS, sessions, JWT libraries) and keep its defaults.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="A hash of guessable inputs is guessable">
                <Code>sha256(email + Date.now())</Code> looks like 64 random characters, but anyone who knows the
                inputs to within a second tries a thousand values. The first quiz shows it.
              </Trap>
              <Trap title="Encrypted is not tamper-proof">
                With AES-CTR or CBC an attacker can flip bits in the ciphertext and flip the same bits in the
                plaintext, without the key. The second quiz changes an amount.
              </Trap>
              <Trap title="Base64 is not encryption">
                Neither is XOR with a fixed string or a reversible “obfuscation”. If it can be decoded without a key,
                it is not protecting anything.
              </Trap>
              <Trap title="What the console shows">
                The PRNG is a small Lehmer generator seeded with a fake clock, standing in for any non-cryptographic
                generator (V8’s <Code>Math.random</Code> is xorshift128+, whose state can be recovered from a few
                outputs). Keys and IVs are random each run; the recovered text is not.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this reset token? It is a SHA-256 of the email and the time."
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. Every input is known or guessable: the attacker typed the email and knows roughly when they asked. At most a thousand hashes find it. Use crypto.randomBytes(32), store only its hash, and expire it quickly."
              />
              <Quiz
                filename="predict.js"
                question="AES-CTR, and someone flips bits in the ciphertext without the key. What is printed?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="CTR encrypts by XOR with a keystream, so XORing the ciphertext with ('10' ⊕ '99') changes the plaintext the same way. Decryption has no way to notice. Use an authenticated mode such as AES-GCM."
              />
              <Quiz
                filename="predict.js"
                question="The same bit flip against AES-GCM with its auth tag checked. What is printed?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="GCM computes a tag over the ciphertext; final() recomputes it and throws when it differs, so a changed message is rejected instead of decrypted. Always set and check the tag, and never use the plaintext before final() succeeds."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
