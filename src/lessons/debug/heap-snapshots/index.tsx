import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function HeapSnapshotsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="heap-snapshots.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'in focus this step' },
          { swatch: 'bg-macro', label: 'reachable, in use' },
          { swatch: 'bg-webapi', label: 'reachable, no longer wanted (leak)' },
          { swatch: 'bg-micro', label: 'unreachable: collected next' },
          { swatch: 'bg-neutral', label: 'roots, or not reached yet' },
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
              The heap is a graph. Objects are nodes, references are edges, and the garbage collector keeps exactly what
              it can reach from the <Term>GC roots</Term>: globals, module scopes, the current stack. A{' '}
              <Term>leak</Term> in a garbage-collected language is never a lost object. It is an object you are done
              with that is still reachable, because something you forgot about still points at it.
            </p>
            <p>
              A <Term>heap snapshot</Term> writes that graph to a file. DevTools (or the sample above) then answers two
              questions: how many of each kind of object are alive, and for one of them, which chain of references, its{' '}
              <Term>retainer path</Term>, keeps it alive.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="Constructor counts">
                Compare two snapshots taken the same way, before and after repeating an action. A class whose count
                grows every time is your suspect. One snapshot alone proves little.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Retainers">
                Read the path from the object back towards the root. Skip the internal steps (array, table) and look
                for the first name you wrote: a variable, a property, a listener. That is the line to fix.
              </KeyItem>
              <KeyItem swatch="bg-neutral" name="system / Context">
                the scope object V8 makes for variables that closures use. A module-level <Code>const</Code> used by
                a function lives there, for as long as the module does.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'An object stays alive while any chain of strong references leads to it from a root.',
                'A snapshot runs a full GC first, so everything in it was reachable at that moment.',
                'Find leaks by comparing counts across snapshots, then read one object’s retainer path.',
                'Fix the retainer, not the object: delete the entry, remove the listener, clear the timer.',
                'Prove the fix with another snapshot taken the same way.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Shallow size hides the real cost">
                A Map node is small on its own. What it keeps alive is its retained size. In DevTools, sort by Retained
                Size to find the objects that would free the most memory.
              </Trap>
              <Trap title="One closure keeps its siblings' variables">
                All closures made in one scope share one Context. If any of them uses a big variable, every closure from
                that scope keeps it alive (see the third quiz).
              </Trap>
              <Trap title="Snapshots are big and slow">
                Writing one pauses the process and needs about as much memory again as the heap. Take them on a test
                instance, not on a busy production server.
              </Trap>
              <Trap title="What the console shows">
                The sample reads the Node 26 snapshot format directly (field and type numbers are hard-coded) and prints
                only counts and the path, which are the same on every run. DevTools shows the same data with sizes.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Four Sessions are created, one is kept in an array. How many Session nodes are in the snapshot?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="writeHeapSnapshot collects garbage before writing. The three Sessions nobody kept are unreachable, so they are gone. Only the one in kept is in the file."
              />
              <Quiz
                filename="predict.js"
                question="Would you approve this memoised area()? What does the forced GC show?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="No. A Map holds its keys strongly, so every shape ever passed in stays alive, and memo only grows. A WeakMap keyed by the shape lets the entry go when the caller drops the shape."
              />
              <Quiz
                filename="predict.js"
                question="make() returns only ping, which never touches big. Is big alive after GC?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="size uses big, so V8 puts big in the Context shared by every closure from make(). ping holds that Context, so big stays alive. Delete the size line and the same run prints big alive: false."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
