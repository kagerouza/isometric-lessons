import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function PasswordHashingLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="password-hashing.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'the attacker’s guesses' },
          { swatch: 'bg-macro', label: 'the hash function and its settings' },
          { swatch: 'bg-micro', label: 'stored safely / the fix' },
          { swatch: 'bg-webapi', label: 'cracked / leaked' },
          { swatch: 'bg-neutral', label: 'at rest / used up' },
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
              Plan for the day your user table leaks. A password hash cannot be reversed, but it can be guessed:
              hash a likely password and compare. How fast that goes is the whole game. A general hash like SHA-256 is
              designed to be fast, so an attacker checks billions of guesses a second, and without a salt one
              precomputed table cracks every user at once. A <Term>password KDF</Term> (key derivation function) such
              as scrypt, argon2id or bcrypt is slow and memory-hungry on purpose and takes a per-user salt, so each guess
              costs real time, for each user separately.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="Fast and unsalted">
                <Code>sha256(password)</Code>: equal passwords give equal hashes, a dictionary is hashed once for the
                whole dump, and GPUs do the rest. MD5, SHA-1 and SHA-256 all belong here.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Salt">
                random bytes per user, stored beside the key. They are not secret; they make every user’s hash
                different, so nothing can be computed in advance or shared between users.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Cost">
                scrypt’s <Code>N</Code> (and argon2id’s memory and time settings, bcrypt’s rounds) set how much work
                one guess takes. Your server pays it once per login; the attacker pays it per guess per user.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Store passwords with scrypt, argon2id or bcrypt, never with MD5, SHA-1, SHA-256 or any fast hash, salted or not.',
                'A fresh random salt per password (16 bytes from crypto.randomBytes), stored with the hash; never one salt for the whole app.',
                'Store the parameters with the hash (N, r, p or the library’s encoded string) so you can raise them later and rehash on the next login.',
                'Compare derived keys with crypto.timingSafeEqual, after checking the lengths match; it throws on different lengths.',
                'Never log, email or store a password in plain text, and never encrypt passwords: anything that can be decrypted can leak decrypted.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="An app-wide salt is not a salt">
                One constant mixed into every hash stops tables built for other sites, but equal passwords still match
                and one dictionary pass still cracks everyone. The first quiz shows it.
              </Trap>
              <Trap title="scryptSync blocks the event loop">
                Each call holds the thread for tens of milliseconds. In a server use the callback version (
                <Code>crypto.scrypt</Code>, run on libuv’s threadpool) and rate-limit login attempts.
              </Trap>
              <Trap title="bcrypt stops at 72 bytes">
                bcrypt ignores everything after the 72nd byte of the password. Prefer argon2id or scrypt for new code, or
                limit the length you accept.
              </Trap>
              <Trap title="What the console shows">
                The sample runs in Node 26.15 with <Code>node:crypto</Code> only. Salts and keys are random each run and
                never printed; the scrypt time is shown bucketed (more than 10 ms; about 30–60 ms on a laptop).
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this? Passwords are hashed with an app salt in front."
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. The salt is the same for everyone, so equal passwords still give equal hashes, and SHA-256 is still fast: one dictionary pass with the salt prepended cracks every user. Use scrypt (or argon2id, bcrypt) with a random salt per user."
              />
              <Quiz
                filename="predict.js"
                question="scrypt with the same salt twice, then with two different salts. What is printed?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="scrypt is deterministic: the same password, salt and parameters always give the same key, which is how verify works. A different salt gives a different key, which is why the salt must be stored with it."
              />
              <Quiz
                filename="predict.js"
                question="timingSafeEqual on equal strings, then on strings of different length. What is printed?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="It compares buffers of the same length only and throws ERR_CRYPTO_TIMING_SAFE_EQUAL_LENGTH otherwise. Derived keys always have the same length; for other secrets, hash both sides first or check the length and treat a mismatch as not equal."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
