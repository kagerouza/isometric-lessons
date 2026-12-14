import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function RagChunkingLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="rag-chunking.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'the chunk or question in focus' },
          { swatch: 'bg-macro', label: 'chunks and context at rest' },
          { swatch: 'bg-micro', label: 'retrieved and relevant / right answer' },
          { swatch: 'bg-webapi', label: 'split apart / wrong answer' },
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
              <Term>Retrieval-augmented generation</Term> (RAG) answers a question from your documents in two separate
              stages. First <Term>retrieval</Term>: the documents were cut into <Term>chunks</Term> ahead of time, each
              chunk was embedded, and the question pulls in the <Term>top k</Term> chunks by similarity (see{' '}
              <LessonLink course="llm" slug="embeddings">Embeddings and similarity</LessonLink>). Then{' '}
              <Term>generation</Term>: those chunks, and only those, go into the prompt, and the model answers from them.
              The model never sees the document. It sees k pieces of it, and the pieces are decided by where you cut.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="A cut in the wrong place">
                Split every 13 words and “Laptops can be returned within” ends one chunk while “14 days.” is a chunk of
                its own. The number has lost its subject, scores low, and is never retrieved.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="A cut on structure">
                Split at headings and each rule stays whole, with its heading on top. The chunk that answers the question
                is also the chunk that matches it.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="k decides what the model reads">
                A chunk that echoes the question (an FAQ heading, a table of contents) can outrank the answer. With
                k = 1 it took the only slot; with k = 2 the answer came in second.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="The context is all it has">
                The model answers from what retrieval handed it. Give it the wrong chunk and it answers fluently and
                wrongly (30 days), or says it doesn’t know.
              </KeyItem>
              <KeyItem swatch="bg-neutral" name="Not retrieved">
                Everything outside the top k might as well not exist for this question.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Chunk on the document’s structure: headings, sections, paragraphs. Fall back to a size limit only inside a section that is too long.',
                'When you must cut by size, overlap the chunks by a sentence or so, so a fact that straddles the cut is whole in at least one of them.',
                'Keep the heading (and the document title) with every chunk. “Within 14 days” means nothing without “Laptops”.',
                'Retrieve more than one chunk. Start around 3 to 5 and measure; long contexts are cheap compared to missing the answer.',
                'Make the model cite the chunk it answered from, and allow “I don’t know” when the chunks don’t say.',
                'Evaluate retrieval separately from generation: for a set of test questions, is the right chunk in the top k? It needs no model call.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Headings look like noise">
                Stripping headings to save tokens leaves two chunks that both say “Returns: within N days.” Retrieval can’t
                tell phones from laptops any more (quiz 2). Headings are cheap and carry the subject.
              </Trap>
              <Trap title="Fixing the prompt won’t fix retrieval">
                If the right chunk isn’t in the context, no instruction in the prompt brings it back. When an answer is
                wrong, look at what was retrieved before you touch the prompt.
              </Trap>
              <Trap title="Tables and lists split worst">
                A size-based cut through a table separates rows from their header, and a cut through a numbered list
                separates step 4 from the thing it refers to. Treat them as one unit, or repeat the header in each chunk.
              </Trap>
              <Trap title="What the console shows">
                The model in the sample is simulated: it reads the retrieved line that best matches the question and
                names a number of days, so the output is the same on every run. Retrieval counts shared words instead of
                comparing embeddings to keep the sample short; the chunking failures are the same either way. A real app
                puts the retrieved chunks into the prompt and calls the model with <Code>@anthropic-ai/sdk</Code>:{' '}
                <Code>client.messages.create(&#123; model: 'claude-opus-5-5', max_tokens: 1024, messages &#125;)</Code>,
                where the user message holds the chunks (each tagged with its id) and the question.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="The same rule cut into chunks of 5 words, first with no overlap, then with an overlap of 2. What are the chunks?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="Without overlap the cut lands after “within”, so 14 days is in a chunk with no subject. With an overlap of 2 each chunk starts 3 words after the last one, so “returned within 14 days” is whole in the second chunk. Overlap costs a few repeated words and saves the facts that straddle a cut."
              />
              <Quiz
                filename="predict.js"
                question="Would you approve this pull request? It removes heading lines from the chunks before retrieval to save tokens. What scores do the chunks get, and what does the model answer about laptops?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="No. Without “# Laptops” both chunks only share “returns” and “days” with the question, so both score 2. The tie goes to the first chunk, the phone rule, and the model answers 30 days for a laptop. Keep headings with their chunks."
              />
              <Quiz
                filename="predict.js"
                question="A retrieval eval: three test questions, the chunk that holds each answer, and what retrieval returned. What is recall at k = 1, 2 and 3?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="At k = 1 only the refund question finds its chunk. At k = 2 the laptop question does too. The phone question never does: chunk 4 isn’t in its top 3, so no k and no prompt fixes it. That is a chunking or embedding problem, found without a single model call."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
