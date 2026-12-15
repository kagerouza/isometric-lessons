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

export default function LruCacheLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="lru-cache.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'key in focus' },
          { swatch: 'bg-macro', label: 'cached key, oldest at slot 0' },
          { swatch: 'bg-micro', label: 'hit' },
          { swatch: 'bg-webapi', label: 'evicted next / slots shifted' },
          { swatch: 'bg-neutral', label: 'evicted' },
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
              An <Term>LRU cache</Term> (least recently used) holds at most <Code>cap</Code> entries. Every hit makes an
              entry the newest; when a new entry does not fit, the oldest one goes. It needs two things to be fast: find
              a key in O(1), and keep the entries in usage order with O(1) moves. A JavaScript <Code>Map</Code> does
              both, because it iterates in insertion order (see{' '}
              <LessonLink course="dsa" slug="hash-maps">
                Hash maps
              </LessonLink>
              ).
            </p>
            <KeyList>
              <KeyItem swatch="bg-micro" name="Hit">
                <Code>delete</Code> then <Code>set</Code>: the key leaves its place and is appended at the end, now the
                newest.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Eviction">
                the first key the Map yields is the oldest: <Code>cache.keys().next().value</Code>. Delete it.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Order is the bookkeeping">
                no timestamps and no sorting. Insertion order, kept fresh by delete + set, is the usage order.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'get and put are O(1): has, get, delete and set are each O(1) on average.',
                'Setting a key that already exists keeps its old place. Delete it first, or the cache forgets it was used.',
                'An array kept in usage order costs O(n) per hit: finding the key plus shifting everything after it adds up to n slots.',
                'The textbook LRU is a hash map plus a doubly linked list; a Map already is that pair, so in JavaScript you get it for free.',
                'A Map used as a cache with no cap only grows. Without eviction it is a memory leak with a friendly name.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="set alone does not refresh">
                <Code>{"cache.set('a', 10)"}</Code> on an existing key only changes the value. a stays where it was, and
                the next eviction can throw out the key you just wrote. Quiz 2 shows it.
              </Trap>
              <Trap title="Deleted entries still take space for a while">
                V8 removes a Map entry by marking it deleted; the table is compacted when it is rebuilt. A cache with
                heavy churn still runs in O(1) amortised, the same argument as a resize in{' '}
                <LessonLink course="dsa" slug="hash-maps">
                  Hash maps
                </LessonLink>
                .
              </Trap>
              <Trap title="The array version looks fine in tests">
                With 3 keys, <Code>indexOf</Code> + <Code>splice</Code> + <Code>push</Code> touch 3 slots. With 100 000
                cached keys, every hit touches 100 000. That is the shift cost from{' '}
                <LessonLink course="dsa" slug="arrays-memory">
                  Arrays in memory
                </LessonLink>{' '}
                paid on the hot path.
              </Trap>
              <Trap title="Objects as keys are compared by reference">
                A Map keyed by <Code>{'{ id: 1 }'}</Code> never hits for a new <Code>{'{ id: 1 }'}</Code>. Key a cache
                by a string such as a URL or an id.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="Capacity 2. What does the last line print?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="After put x, put y the order is x y. get('x') moves x to the end: y x. put('z') makes it y x z, three keys, so the oldest, y, is evicted. get('y') is a miss, and the keys left are x z."
              />
              <Quiz
                question="put forgets to delete before set. Which keys are left?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="put('a', 10) updates a in place, so the order stays a b. put('c') makes it a b c and evicts the first key: a, the one written most recently. With delete first, the order would have been b a c and b would go."
              />
              <Quiz
                question="How many slots does each touch cost in a 5-key array?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="Touching a scans 1 slot and shifts 4. Touching c at index 1 scans 2 and shifts 3. Touching c again, now last, scans 5 and shifts none. Always 5: the array pays n slots per hit, wherever the key sits."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
