import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function ComponentLifecycleLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="App.jsx"
        steps={steps}
        legend={[
          { swatch: 'bg-stack', label: 'rendering / running now' },
          { swatch: 'bg-macro', label: 'rendered this pass' },
          { swatch: 'bg-micro', label: 'effect live' },
          { swatch: 'bg-webapi', label: 'state update queued' },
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
              A component instance lives at one position in the tree. It is born once, updated any number of times,
              and removed once. Each stage has the same shape: <Term>render</Term> (call the function), <Term>commit</Term>{' '}
              (change the DOM), then <Term>effects</Term> (run code that talks to the outside world).
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="Mount">
                first render, DOM inserted, then every effect runs once. Children's effects run before their parent's.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Update">
                same type at the same position renders again and keeps its state. Effects whose dependencies changed run
                their old cleanup, then the new effect. The rest stay as they are.
              </KeyItem>
              <KeyItem swatch="bg-muted" name="Unmount">
                the parent stops returning it (or its type or key changes). React removes its DOM, runs every cleanup it
                still holds and throws its state away.
              </KeyItem>
            </KeyList>
            <p>
              In the scene, a slate effect block is committed but not yet run. Green means the effect is set up and still
              in place.
            </p>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'useEffect never runs during render. It records a function; React calls it after the commit.',
                'On mount and update, effects run bottom-up: a child\'s effect fires before its parent\'s.',
                'A cleanup always runs before the next run of the same effect, and it sees the values from its own render.',
                <>
                  With <Code>[]</Code> the effect runs once and cleans up on unmount. With no array it re-runs after every
                  render. With <Code>[n]</Code> it re-runs when <Code>n</Code> changes by <Code>Object.is</Code>.
                </>,
                'When a whole subtree unmounts, cleanups run parent first, then children, the reverse of the mount order.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Expecting effects to run during render">
                Code inside <Code>useEffect</Code> does not exist yet while the component renders. If you read DOM
                size there or set up a subscription, it happens after the commit, once the DOM is in place.
              </Trap>
              <Trap title="A new key is a new life">
                Changing <Code>key</Code> (or swapping a component for a different type at the same spot) does not
                update the instance; it unmounts the old one and mounts a fresh one. Useful for resetting a form,
                surprising when you did not mean it.
              </Trap>
              <Trap title="StrictMode runs effects twice (dev only)">
                In development, <Term>StrictMode</Term> mounts every component, immediately unmounts it and mounts it again,
                so you see effect, cleanup, effect. It is there to prove your cleanup undoes your effect. Production
                builds run each effect once.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="Mount, then unmount the whole tree: what is the order?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="On mount, effects run child first. On unmount React walks the deleted subtree from the top, so App's cleanup runs before Child's. Do not write cleanups that depend on a child still being set up."
              />
              <Quiz
                question="No dependency array: what gets logged?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Without an array the effect re-syncs after every render. Each time, the previous render's cleanup runs first and still sees its own n, then the new effect runs with the new n."
              />
              <Quiz
                question="Changing the key: what gets logged on the click?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="The [] effect would never re-run on an update. But key changed from 1 to 2, so React treats it as a different instance: the old Box unmounts (cleanup) and a new Box mounts (effect)."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
