import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function ArraySortLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="array-sort.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'item being placed' },
          { swatch: 'bg-webapi', label: 'compared as a string' },
          { swatch: 'bg-micro', label: 'in order / run' },
          { swatch: 'bg-macro', label: 'not placed yet' },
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
              <Code>Array.prototype.sort</Code> is a contract plus an engine. The contract, from the spec: with no
              comparator, items are compared as strings; with one, your function decides; the sort is{' '}
              <Term>stable</Term>; <Code>undefined</Code> and holes go last; the array itself is rearranged. The
              engine, in V8 since version 7.0, is <Term>TimSort</Term>: it finds <Term>runs</Term> already in order,
              finishes short ones with binary insertion, and merges the runs. In Node 26 an array of fewer than 8 items
              skips the run search and is sorted by binary insertion alone.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="Default order">
                <Code>String(a)</Code> vs <Code>String(b)</Code>, by UTF-16 code units. Right for words, wrong for
                numbers, and not locale-aware.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Comparator">
                returns a number: negative puts <Code>a</Code> first, positive puts <Code>b</Code> first, 0 keeps the
                current order. It must be consistent: same pair, same answer, every time.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Run">
                a stretch that is already ascending (or strictly descending, which TimSort reverses). Sorted input of 8
                or more items is one run and costs n − 1 comparisons.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'No comparator means string comparison: [10, 9, 1].sort() gives 1, 10, 9.',
                'Numbers ascending: (a, b) => a - b. Descending: (a, b) => b - a. Words for people: a.localeCompare(b).',
                'Stable since ES2019 in every engine: equal items keep their input order.',
                'sort rearranges the array and returns the same array. toSorted (ES2023) returns a sorted copy.',
                'undefined values are moved to the end without calling the comparator, and holes go after them.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="A comparator that returns a boolean">
                <Code>{'(a, b) => a > b'}</Code> returns <Code>true</Code> or <Code>false</Code>, which become 1 and
                0. It never says “a first”, so the result depends on the engine’s algorithm. In current V8 it can leave
                the array unchanged.
              </Trap>
              <Trap title="Inconsistent comparators">
                A comparator that is random, or that disagrees with itself (a before b, b before c, c before a), makes
                the order implementation-defined. Shuffling with <Code>{'() => Math.random() - 0.5'}</Code> is biased;
                use Fisher–Yates.
              </Trap>
              <Trap title="Sorting a copy you didn’t make">
                <Code>const sorted = props.items.sort()</Code> also sorts <Code>props.items</Code>. In React state
                that is a mutation. Use <Code>toSorted()</Code> or <Code>[...items].sort()</Code>.
              </Trap>
              <Trap title="Counts are V8’s">
                The comparator call counts here come from Node 26 (V8 14.6). They show how TimSort works, but another
                engine or version may call the comparator a different number of times: Node 20 sorted the four people
                with 5 calls, not 4. Never rely on the count or the call order.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="What is the array after sorting, and how many times was the comparator called?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="sort takes undefined and holes out before comparing: only 3, 1 and 2 reach the comparator, and binary insertion places them in 3 calls. undefined is put after them and the hole after that, and the length stays 5."
              />
              <Quiz
                question="The first comparator returns a boolean. What do the two lines print?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="true and false become 1 and 0, never a negative number, so sort is never told to put a before b. Here nothing moves. With a - b the comparator gives real answers and the sort works."
              />
              <Quiz
                question="What does this print?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="sort rearranged a and returned a itself, so a === b. toSorted left a alone and returned a new, descending copy."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
