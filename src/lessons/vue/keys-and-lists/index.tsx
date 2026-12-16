import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function KeysAndListsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="keys-and-lists.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'running now' },
          { swatch: 'bg-macro', label: 'data or a row at rest' },
          { swatch: 'bg-micro', label: 'kept with its own item' },
          { swatch: 'bg-webapi', label: 'state on the wrong item' },
          { swatch: 'bg-neutral', label: 'removed, unmounted' },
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
              When a list rerenders, Vue has an old row list and a new one and must decide which old row becomes which
              new row. The <Term>key</Term> is the only thing it matches on. Same key: keep that component instance and
              its DOM, and patch its props. Key gone: unmount. New key: mount. Everything a row holds that isn’t in its
              props (local refs, an input’s text, focus, a running animation) goes wherever its key goes. React’s keys
              work the same way; the bug looks the same in both.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="Key = identity">
                a key says “this is the same row as before”. It should belong to the item: an id from the database, a
                slug, anything that stays with it when the list is sorted, filtered or spliced.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Index keys follow positions">
                with <Code>:key="i"</Code>, removing the first item makes Vue keep rows 0 and 1, patch their props, and
                drop the last. State stays at its position and lands on a different item.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Stable keys move rows">
                with <Code>:key="p.id"</Code>, Vue unmounts exactly the removed item’s row and moves or keeps the
                others, state included.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="A key can force a fresh instance">
                changing the key of a single component throws the old instance away and mounts a new one, a clean way to
                reset a form when the record it edits changes.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Key every v-for by an id that belongs to the item. Never by index when rows hold state, inputs or components.',
                'An index key is fine only for a static list that is never reordered, filtered or spliced and whose rows hold nothing.',
                'Keys must be unique among siblings. Two items with the same name need an id, not the name.',
                'Want a component to start over when its subject changes? Give it :key="subject.id" instead of resetting every field by hand.',
                'When adding an item without an id yet, create a temporary one (a counter, crypto.randomUUID()) at creation time, not during render.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Uncontrolled inputs">
                An <Code>{'<input>'}</Code> without <Code>v-model</Code> keeps its text in the DOM element, not in your
                data. With index keys, inserting at the top moves the text to the new first row.
              </Trap>
              <Trap title="It looks fine until someone deletes">
                Index keys pass every test that only appends. The bug shows up on remove, insert at the top, sort and
                filter, which are exactly the actions users do on lists.
              </Trap>
              <Trap title="A random key on every render">
                <Code>:key="Math.random()"</Code> makes every key new on every render, so every row is unmounted and
                mounted again each time: state lost and work wasted.
              </Trap>
              <Trap title="What the console shows">
                The sample runs with real Vue 3.5 in Node, with jsdom for the DOM; <Code>Row.vue</Code> is compiled
                with Vue’s own SFC compiler. The duplicate-key warning prints with the key it found but without
                the component trace. Quizzes leave out the <Code>import</Code> line.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this list? A note is typed into the first row, then milk is added at the top. Which row has the note?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. With index keys, the new milk item takes key 0, so the existing first p and its input are reused for milk, and the note typed for bread sits next to milk. Key by an id that belongs to each todo."
              />
              <Quiz
                filename="predict.js"
                question="Profile is keyed by userId. A draft is typed, then userId changes. What prints?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The key changed, so Vue unmounts the old Profile and mounts a new one: mounted prints twice and the new instance’s draft starts empty. Without the key, the same instance would get id 2 and keep the old draft."
              />
              <Quiz
                filename="predict.js"
                question="Names are used as keys, and the new list has Ana twice. What happens?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="Vue warns about duplicate keys in development and still renders three items, but it can’t tell the two Ana rows apart, so state and DOM can attach to the wrong one. Use a unique id."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
