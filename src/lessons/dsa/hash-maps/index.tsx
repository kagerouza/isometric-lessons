import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function HashMapsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="hash-maps.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'key being set or looked up' },
          { swatch: 'bg-macro', label: 'bucket / stored entry' },
          { swatch: 'bg-micro', label: 'found' },
          { swatch: 'bg-webapi', label: 'collision / resize' },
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
              A <Term>hash map</Term> never searches for a key. It <em>computes</em> where the key must be: a{' '}
              <Term>hash function</Term> turns the key into a number, and <Code>hash % buckets.length</Code> turns
              that number into an array index. Looking a key up repeats the same arithmetic and lands on the same
              bucket. The only searching left is inside that one bucket, and the map keeps buckets short by
              growing before they fill up.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="Hash">
                same key in, same number out, every time. A good hash spreads similar keys (<Code>cat</Code>,{' '}
                <Code>bat</Code>) far apart. It does not have to be unique.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Collision">
                two keys whose hashes give the same index. They share the bucket as a short list, and lookups compare
                keys one by one with <Code>===</Code>.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Load factor">
                entries divided by buckets. Past a limit (0.75 here) the map doubles its buckets and rehashes every
                entry, because every index was a remainder of the old length.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'get, set, has and delete are O(1) on average: one hash, one index, a short bucket.',
                'The worst case is O(n): if every key collides, one bucket holds everything and becomes a list.',
                'A resize costs O(n), but doubling means it happens rarely enough that each insert still costs O(1) on average (amortised).',
                'Map and Set compare keys with SameValueZero: NaN equals NaN, and objects match only by reference.',
                'V8 keeps Map entries in a separate table in insertion order, and the buckets point into it. That is why iteration follows insertion order, not hash order.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Plain objects turn keys into strings">
                <Code>{'obj[{ id: 1 }]'}</Code> stores the key <Code>"[object Object]"</Code>, so every object key
                collides with every other. Use a <Code>Map</Code> when keys are not strings.
              </Trap>
              <Trap title="An equal-looking object is a different key">
                <Code>{'map.get({ id: 1 })'}</Code> builds a new object, and a new object is never the one you
                stored. Keep the original reference, or key the map by a string such as the id.
              </Trap>
              <Trap title="This sample is simplified">
                It never overwrites a key that already exists, and its hash grows without limit. A real hash stays
                within 32 bits; V8 computes a string’s hash once and caches it on the string.
              </Trap>
              <Trap title="One slow insert in a million">
                Amortised O(1) means most inserts are cheap and the one that triggers a resize is not. In a tight
                latency budget, build the map up front or keep it from crossing a resize at a bad moment.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="What do the two lines print?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="Map treats NaN as equal to NaN, so the first get finds 'a'. { id: 1 } is a new object, not the stored key, so get returns undefined. A plain object turns both object keys into the same string, '[object Object]', so o[{ id: 2 }] finds 'c'."
              />
              <Quiz
                question="The hash is the key’s length. How many checks does each lookup take, and how many buckets are used?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Every three-letter word hashes to 3 and every four-letter word to 4, so red, tan and sky share bucket 3 and jade and mint share bucket 4. sky is third in its bucket, mint second. Eight buckets, two used: a bad hash turns the map into a few lists."
              />
              <Quiz
                question="What order do the keys come out in?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="Map iterates in insertion order. Deleting a and setting it again appends it at the end. Setting b again only changes its value, so b keeps its original place."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
