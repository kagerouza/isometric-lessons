import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function GuardsAndRolesLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="guards-and-roles.ts"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'the request or check in focus' },
          { swatch: 'bg-macro', label: 'metadata at rest' },
          { swatch: 'bg-micro', label: 'passed, or refused as it should be' },
          { swatch: 'bg-webapi', label: 'a check that failed' },
          { swatch: 'bg-neutral', label: 'not used' },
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
              A <Term>guard</Term> is a function that runs before the handler and answers yes or no. It gets an{' '}
              <Code>ExecutionContext</Code>, so it knows the request and which class and method will handle it, and with
              the <Term>Reflector</Term> it can read the <Term>metadata</Term> decorators put on them. Decorators like{' '}
              <Code>@Roles()</Code> and <Code>@Public()</Code> are only labels; the guard is the only thing that gives them
              meaning.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="Labels">
                <Code>SetMetadata(key, value)</Code> stores a value on a class or method. Nothing reads it unless your
                guard does.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="The answer">
                return <Code>true</Code> to continue, <Code>false</Code> for 403 Forbidden, or throw your own exception
                (401 Unauthorized when there is no user at all).
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Global by default">
                an <Code>APP_GUARD</Code> provider runs on every route and can inject services. Routes opt out with a
                public label instead of opting in.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Where to look">
                read metadata from the handler and the class (<Code>getAllAndOverride</Code>), or method-level labels are
                silently ignored.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Use 401 when there is no valid user, 403 when there is a user without permission. Returning false always means 403.',
                'Prefer one global guard with an explicit @Public() to per-controller @UseGuards: a forgotten guard fails open, a forgotten @Public fails closed.',
                'Read labels with getAllAndOverride([handler, class]) so a method can override its class, or getAllAndMerge to combine them. Never read only one of the two.',
                'Guards decide access to a route, not to a record. "May this user edit invoice 7?" needs a check against the data in the handler or service.',
                'Keep identity out of headers the client controls: a real guard verifies a token or session and only then trusts the roles in it.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Metadata read from the wrong place">
                <Code>reflector.get(key, context.getClass())</Code> sees only class labels. Put <Code>@Roles(&apos;admin&apos;)</Code>{' '}
                on one method and the guard never notices (quiz 1).
              </Trap>
              <Trap title="Route access is not record access">
                A guard that lets every user call <Code>GET /invoices/:id</Code> still has to make sure the invoice is theirs.
                That is the broken-authorization lesson in the Security course.
              </Trap>
              <Trap title="Guards and other transports">
                The same guard can run for WebSockets or microservices, where there is no HTTP request.{' '}
                <Code>switchToHttp()</Code> then returns nothing useful; check <Code>context.getType()</Code> first.
              </Trap>
              <Trap title="What the console shows">
                The sample runs with real NestJS 12 and real HTTP requests on 127.0.0.1 (the port is never printed). The
                x-user and x-role headers stand in for a verified token so the guard’s logic stays short. The listing
                leaves out the Nest imports and <Code>opts</Code>; the checker adds them.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.ts"
                question="Would you approve this PR? It makes delete admin-only. A user with role user calls it."
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. The guard reads roles from the class only, and the class has none, so need is undefined and every request passes. The @Roles('admin') on the method is never read. Use getAllAndOverride with [c.getHandler(), c.getClass()]."
              />
              <Quiz
                filename="predict.ts"
                question="The class needs admin; /me says user. A user calls both routes. What comes back?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="getAllAndOverride returns the first value it finds, handler before class. /me has its own @Roles('user'), so the user passes. /report has none, so the class’s admin applies: 403."
              />
              <Quiz
                filename="predict.ts"
                question="One guard returns false, the other throws UnauthorizedException. What status and message does each route return?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="false makes Nest throw ForbiddenException with the message Forbidden resource. Throwing your own exception decides the status yourself: 401 Unauthorized."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
