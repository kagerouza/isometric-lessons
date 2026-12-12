import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function ServerActionsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="actions.ts"
        steps={steps}
        outputTitle="next"
        legend={[
          { swatch: 'bg-stack', label: 'running now' },
          { swatch: 'bg-macro', label: 'prerendered / cached' },
          { swatch: 'bg-micro', label: 'fresh / in the browser' },
          { swatch: 'bg-webapi', label: 'on the network' },
          { swatch: 'bg-neutral', label: 'idle / stale' },
          { swatch: 'border-2 border-webapi bg-transparent', label: 'unchecked caller' },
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
              A file that starts with <Code>'use server'</Code> turns each exported async function into an{' '}
              <Term>action id</Term>. A Server Component can hand that function to <Code>{'<form action>'}</Code>, but
              only the id reaches the browser. Submitting calls the id with a POST to the page’s own URL, and because
              the action and the render happen in one request, the answer can already contain the updated page.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="The request">
                with JavaScript, a fetch: <Code>POST</Code>, header <Code>Next-Action: &lt;id&gt;</Code>,{' '}
                <Code>Accept: text/x-component</Code>, body <Code>FormData</Code>. Without it, an ordinary form post
                with the id in a hidden field.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="The action">
                plain server code that receives the FormData. It may read cookies, write to a database and call{' '}
                <Code>revalidatePath</Code> or <Code>updateTag</Code>.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="The response">
                an RSC payload with the return value and, if the action revalidated something on this page, a fresh
                render of it (<Code>x-action-revalidated: 1</Code>). Without JavaScript, a whole HTML page.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                <>
                  <Code>'use server'</Code> at the top of a file makes every export an action; inside a Server Component
                  function body it makes just that function one.
                </>,
                'Submitting a form whose action is an action sends one POST to the current URL. With JavaScript the response is text/x-component; without it, text/html.',
                <>
                  Without <Code>revalidatePath</Code> or <Code>updateTag</Code>, the response carries only the return
                  value. A static page then keeps showing build-time data, even after a reload.
                </>,
                'After a successful action React resets the form’s uncontrolled inputs.',
                'Every action is a public endpoint: anyone with the id can POST to it, with any body.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="The form is not the security boundary">
                The id sits in the page’s HTML and the hidden input of every form that uses it. Next rejects posts
                whose <Code>Origin</Code> doesn’t match the host, which stops other websites, not scripts: curl without
                an Origin header got a warning and a 200. Check input, the session and permissions inside the action.
              </Trap>
              <Trap title="Ids are hashes, not names">
                The id here was a 42-character hex string (shown as <Code>&lt;action-id&gt;</Code>). It is derived at
                build time, so don’t hard-code it; and it stayed the same across rebuilds of unchanged code, so don’t
                treat it as a secret either.
              </Trap>
              <Trap title="revalidatePath doesn’t re-render other tabs">
                It marks the cached route stale and makes this response carry a fresh tree. Someone already looking at
                / sees the new item only after their next navigation or reload, when the stale page is rendered again.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="The action forgets to revalidate. What does the list show?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="The push happens in server memory, but nothing told Next that / changed. The action response holds only the return value, so the browser keeps its tree, and the reload is served the HTML prerendered at build time."
                filename="actions.ts"
              />
              <Quiz
                question="Two posts straight to the action. What happens to each?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Next compares the Origin header with the host to block cross-site form posts. A script can simply leave Origin out: Next logs a warning about the missing header and runs the action. Only checks inside addTodo protect it."
                filename="terminal"
              />
              <Quiz
                question="The action returns early. Does the page render on the server?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="With JavaScript, nothing revalidated, so the RSC response carries just the return value and Page doesn't run. Without JavaScript the browser needs a whole document back, so Next renders the page for the response either way."
                filename="page.tsx"
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
