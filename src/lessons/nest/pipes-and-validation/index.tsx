import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function PipesAndValidationLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="pipes-and-validation.ts"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'the pipe option at work' },
          { swatch: 'bg-macro', label: 'a field or rule at rest' },
          { swatch: 'bg-micro', label: 'checked, stripped or refused as meant' },
          { swatch: 'bg-webapi', label: 'got through unchecked, a failed rule' },
          { swatch: 'bg-neutral', label: 'no pipe, removed' },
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
              A <Term>DTO</Term> class with class-validator decorators is a list of rules, nothing more. TypeScript types
              vanish at runtime, so <Code>@Body() dto: CreateUser</Code> is whatever JSON the client sent. A{' '}
              <Term>pipe</Term> is the layer that runs between the request and your handler’s arguments;{' '}
              <Term>ValidationPipe</Term> is the one that reads the DTO’s decorators and applies them. Its options decide
              what happens to fields the DTO doesn’t mention.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="No pipe">
                the handler gets the raw JSON: wrong types and extra fields included.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="ValidationPipe">
                checks decorated properties and answers 400 with one message per failed rule. Undecorated properties are
                left alone.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="whitelist">
                strips every property without a decorator. <Code>forbidNonWhitelisted</Code> turns that into a 400
                instead.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="transform">
                turns the plain object into a real instance of the DTO and converts types where it can. Without it,{' '}
                <Code>dto instanceof CreateUser</Code> is false.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Register ValidationPipe globally (useGlobalPipes or an APP_PIPE provider) with whitelist: true. A per-route pipe is the one someone forgets.',
                'Give every DTO property a decorator, even a loose one like @IsOptional() or @IsString(). With whitelist, an undecorated property is silently dropped.',
                'Never pass a request DTO straight into a database save or an update: that is how isAdmin, role or ownerId get set by the client.',
                'Route and query parameters are always strings. Use ParseIntPipe, ParseUUIDPipe and friends, or transform: true, before treating them as numbers.',
                'Nested objects need @ValidateNested() and @Type(() => Child), or their contents are never checked.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Mass assignment">
                <Code>repo.save(dto)</Code> or <Code>Object.assign(user, dto)</Code> with an unchecked body lets a client
                set any column it can guess. whitelist is the guard rail; mapping fields by hand is the stronger fix. The
                Security course covers the wider problem in{' '}
                <Code>broken-authorization</Code>.
              </Trap>
              <Trap title="The vanishing field">
                With whitelist on, a property that has no decorator is removed without an error (quiz 1). It looks like a
                bug in the update code, when the DTO just forgot <Code>@IsEmail()</Code>.
              </Trap>
              <Trap title="Interfaces can’t validate">
                A DTO written as an <Code>interface</Code> or <Code>type</Code> leaves nothing at runtime: ValidationPipe
                has no class to read rules from and lets everything through.
              </Trap>
              <Trap title="What the console shows">
                The sample runs with real NestJS 12 and class-validator; each <Code>post()</Code> starts a fresh app on
                127.0.0.1 (the port is never printed) with a different pipe, and prints the status and body. The handler
                returns what it received, which stands in for what it would save. The listing leaves out the Nest imports
                and <Code>opts</Code>; the checker adds them.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.ts"
                question="Would you approve this PR? It lets users change their email. What does the handler receive?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. email has no decorator, so whitelist strips it before the handler runs: the email is never saved and no error says why. Add @IsEmail() to the DTO."
              />
              <Quiz
                filename="predict.ts"
                question="Both parameters are typed number. What does typeof say in each handler?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Route parameters are always strings; the number type is only a claim TypeScript can’t check at runtime. ParseIntPipe actually converts it (and answers 400 if it can’t)."
              />
              <Quiz
                filename="predict.ts"
                question="The same body is posted twice, with transform off and then on. Is dto an instance of CreateUser?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="Without transform the pipe validates a plain object and passes that same object on. With transform: true it passes the CreateUser instance class-transformer built, so methods and defaults on the class work."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
