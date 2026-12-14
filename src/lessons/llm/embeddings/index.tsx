import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function EmbeddingsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="embeddings.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'the text, model or step in focus' },
          { swatch: 'bg-macro', label: 'text and vectors at rest' },
          { swatch: 'bg-micro', label: 'retrieved and relevant' },
          { swatch: 'bg-webapi', label: 'no match / wrong model / wrong answer' },
          { swatch: 'bg-neutral', label: 'not retrieved' },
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
              An <Term>embedding model</Term> turns a piece of text into a fixed-length list of numbers, a{' '}
              <Term>vector</Term>. It is trained so that texts with close meanings get vectors that point in nearly the
              same direction, whatever words they use. Search then becomes geometry: embed every document once, embed
              the query, and rank documents by <Term>cosine similarity</Term>, the cosine of the angle between the two
              vectors (1 is the same direction, 0 is unrelated).
            </p>
            <KeyList>
              <KeyItem swatch="bg-micro" name="Meaning, not spelling">
                “Charged twice, where is my cash?” shares no word with “Refunds go to your card in 5 days”, but both
                point along the money axis, so the refunds article ranks first. Keyword search found nothing.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Vectors are stored">
                Documents are embedded once and kept, usually in a vector database or a <Code>vector</Code> column. Only
                the query is embedded per request.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Scores are relative">
                0.91 against 0.90 is a tie. The score orders candidates; it doesn’t say “correct”. Hand the top few to
                the model and let it read them.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="One model per space">
                A vector only means something next to vectors from the same model and version. Mix them and the numbers
                still come out, with no error, and rank nonsense first.
              </KeyItem>
              <KeyItem swatch="bg-neutral" name="Not retrieved">
                Whatever falls below the cut never reaches the model. If the answer is there, the model can’t use it.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Embed documents and queries with the same model and version. Store the model name next to every vector and refuse to compare across models.',
                'When you change embedding models, re-embed everything. There is no partial upgrade.',
                'Use cosine similarity, or a dot product only on vectors you have normalised to length 1 (many providers return them normalised: check, don’t assume).',
                'Retrieve the top few, not the top one. Near ties are common and the order between them is noise.',
                'Keep keyword search as well. Exact ids, error codes and product names are where embeddings are weakest; many systems combine both scores (hybrid search).',
                'Guard against empty queries: a vector of all zeros gives NaN, and NaN breaks sort.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="A dot product rewards length">
                Without dividing by the lengths, a long document that mentions everything beats a short one that is
                exactly on topic (quiz 1). Cosine divides that out. If the vectors are already normalised, dot product
                and cosine are the same number and the dot product is cheaper.
              </Trap>
              <Trap title="Mixed versions fail silently">
                Two embedding models with the same vector length produce arrays that compare without a type error. The
                ranking is simply wrong, and nobody notices until users complain. Make the model name part of the
                index, not a comment.
              </Trap>
              <Trap title="Similar isn’t the same as answering">
                “How do I cancel?” and “How do I not cancel?” are close in meaning to an embedding model. Retrieval finds
                candidates; the model reading them, or a check in your code, decides.
              </Trap>
              <Trap title="What the console shows">
                The embedding model in the sample is simulated: it counts known words on four hand-picked concept axes,
                so the output is the same on every run. Real models learn about a thousand axes that have no names.
                The cosine similarity and the ranking are real code. Anthropic has no embeddings endpoint, so an app
                using Claude calls a separate embedding provider for the vectors, then sends the retrieved text to Claude
                with <Code>@anthropic-ai/sdk</Code>:{' '}
                <Code>client.messages.create(&#123; model: 'claude-opus-5-5', max_tokens: 1024, messages &#125;)</Code>.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="A query about refunds, a short refund policy and a long FAQ about everything. What do the raw dot product and the cosine give for each?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="The dot product grows with length, so the FAQ scores 6 against the policy’s 3 and wins. Cosine divides by both lengths: the policy points exactly the same way as the query (1.00) and the FAQ only partly (0.71). Rank with cosine, or normalise first."
              />
              <Quiz
                filename="predict.js"
                question="Would you approve this pull request? It switches to a new embedding model for queries and new articles but keeps the old vectors to save money. What does search return?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="No. The cash question scores 0.00 against the refunds article, because the article’s vector comes from v1 and the query’s from v2, whose axes are in another order. The parcel question matches both articles at 1.00. Nothing throws. Re-embed every article when you change models, and store the model name with each vector."
              />
              <Quiz
                filename="predict.js"
                question="What does cosine similarity print for each pair, including a query with no word the model knows?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="[2, 4] is [1, 2] doubled: same direction, 1.00. Perpendicular vectors give 0.00 and opposite ones -1.00. An all-zero vector has length 0, so the division is 0 / 0, NaN, and a sort comparing NaN scores puts results in an arbitrary order. Check for it before ranking."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
