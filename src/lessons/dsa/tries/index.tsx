import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function TriesLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="tries.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'path walked now' },
          { swatch: 'bg-webapi', label: 'new node' },
          { swatch: 'bg-micro', label: 'a word ends here' },
          { swatch: 'bg-macro', label: 'letter node' },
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
              A <Term>trie</Term> (a prefix tree) stores words as paths. Each edge is one letter, each node is “the
              prefix spelled so far”, and a flag on the node says whether a whole word stops there. Words that start
              the same way share the same first nodes, so finding every word that starts with <Code>ca</Code> means
              walking two edges and then collecting the subtree below.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="Node">
                a map from the next letter to a child node, plus <Code>end</Code>. The node does not store its own
                letter or word: both come from the path that led to it.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="End flag">
                marks a complete word. Without it, <Code>car</Code> and the prefix of <Code>cart</Code> would look the
                same.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Walk">
                insert, has and complete all start at the root and follow one child per letter. Their cost depends on
                the length of the word, not on how many words the trie holds.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'insert and has are O(L), where L is the length of the word.',
                'Collecting completions is O(P + S): the prefix length P, plus the size S of the subtree under it.',
                'A failed prefix stops at the first missing letter, often after one or two steps.',
                'Memory is one node per distinct prefix. Shared prefixes are stored once; unrelated words cost a node per letter.',
                'Children kept in a plain object come back in insertion order, except digit keys, which come first in numeric order. Sort them if you need alphabetical results.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="A prefix is not a word">
                After inserting <Code>card</Code>, the path c-a-r exists but its end flag is false. Checking only that
                the path exists reports words you never inserted.
              </Trap>
              <Trap title="Objects per node add up">
                Every node here is two JavaScript objects. For a large dictionary that is a lot of small allocations; a
                compact trie merges single-child chains into one edge (a radix tree), or stores children in arrays.
              </Trap>
              <Trap title="Characters are not always letters">
                <Code>for…of</Code> walks a string by code point, so an emoji or an accented letter is one step. Two
                strings that look the same can still differ (é as one code point or as e plus an accent): normalise
                with <Code>str.normalize()</Code> first.
              </Trap>
              <Trap title="When a Set is enough">
                If you only ever ask “is this exact word present?”, a <Code>Set</Code> answers in O(1) on average with
                far less code. A trie earns its place when you need prefixes.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="How many nodes are created (not counting the root)?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="to, tea, ted and ten share t; tea, ted and ten share te. That is t, o, e, a, d, n: six nodes. in and inn share i and n, and inn adds one more n: three nodes. 6 + 3 = 9."
              />
              <Quiz
                question="What do the two lines print?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="After inserting card, the path to r exists but its end flag is false, so has('car') is false. cards runs off the end of the trie, n becomes undefined and the optional chain gives false. Inserting car only flips the flag on the existing r node."
              />
              <Quiz
                question="The words are inserted as ab, a2, a1. In what order does the walk find them?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="for…in over an object lists integer-like keys first, in ascending order, then the other string keys in insertion order. So a's children come out as 1, 2, b, whatever order they were added in."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
