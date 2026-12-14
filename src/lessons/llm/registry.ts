import { lazy } from 'react'
import type { LessonMeta, Track } from '../registry'

/*
 * LLM course (building with language models). Lesson folders live in src/lessons/llm/<slug>/. A lesson without
 * `Component` shows as "planned". Samples are plain Node scripts with a small seeded fake model inside them, checked
 * with scripts/check-dsa-lesson.mjs.
 */

export const llmTracks: Track[] = [
  {
    id: 'llm-text',
    course: 'llm',
    title: 'What the model does with your text',
    blurb: 'Tokens, the context window, sampling, confident answers with no source, and prompts that read like code.',
    az: { title: 'Model mətninlə nə edir', blurb: 'Token-lər, context window, sampling, mənbəsiz inamlı cavablar və kod kimi oxunan prompt-lar.' },
  },
  {
    id: 'llm-api',
    course: 'llm',
    title: 'Building on the API',
    blurb: 'Output you validate, the tool-calling loop, streaming, embeddings, chunking for RAG, and what each request costs.',
    az: { title: 'API üzərində qurmaq', blurb: 'Yoxladığın output, tool çağırma dövrü, streaming, embedding-lər, RAG üçün chunking və hər request-in qiyməti.' },
  },
  {
    id: 'llm-safe',
    course: 'llm',
    title: 'Shipping it safely',
    blurb: 'Instructions hidden in data, agents with too much power, evals that catch regressions, and the ways a call fails.',
    az: { title: 'Təhlükəsiz göndərmək', blurb: 'Data-nın içində gizlənmiş təlimatlar, həddən artıq gücü olan agent-lər, regression-ları tutan eval-lar və çağırışın fail olma yolları.' },
  },
]

type Plan = Omit<LessonMeta, 'Component'>
const plan: Plan[] = [
  // What the model does with your text
  {
    slug: 'tokens',
    title: 'Tokens, not words',
    summary: 'The model reads pieces of words. The same sentence in Azerbaijani splits into more pieces, so it costs more and fills the window sooner.',
    track: 'llm-text',
    topic: 'Tokens',
    minutes: 9,
    tone: 'stack',
    az: { title: 'Söz yox, token', summary: 'Model sözlərin hissələrini oxuyur. Eyni cümlə azərbaycanca daha çox hissəyə bölünür, ona görə daha baha başa gəlir və window-u tez doldurur.', topic: 'Token-lər' },
  },
  {
    slug: 'context-window',
    title: 'The context window',
    summary: 'The model remembers nothing between calls. You resend the whole conversation, and when it no longer fits, something gets dropped.',
    track: 'llm-text',
    topic: 'Context',
    minutes: 10,
    tone: 'macro',
    az: { title: 'Context window', summary: 'Model çağırışlar arasında heç nə yadda saxlamır. Bütün söhbəti yenidən göndərirsən, sığmayanda isə nəsə atılır.', topic: 'Context' },
  },
  {
    slug: 'sampling',
    title: 'Sampling and temperature',
    summary: 'Each next token is a draw from a list of options. The same prompt can give a different answer, and temperature changes the odds.',
    track: 'llm-text',
    topic: 'Sampling',
    minutes: 9,
    tone: 'micro',
    az: { title: 'Sampling və temperature', summary: 'Hər növbəti token seçimlər siyahısından çəkilir. Eyni prompt fərqli cavab verə bilər, temperature isə ehtimalları dəyişir.', topic: 'Sampling' },
  },
  {
    slug: 'grounding',
    title: 'Confident and wrong',
    summary: 'A model asked about something it was never shown still answers fluently. Give it the source and a way to say "I don\'t know".',
    track: 'llm-text',
    topic: 'Grounding',
    minutes: 10,
    tone: 'webapi',
    az: { title: 'İnamlı və səhv', summary: 'Heç vaxt görmədiyi şey haqqında soruşulan model yenə rahat cavab verir. Ona mənbəni və "bilmirəm" demək yolunu ver.', topic: 'Grounding' },
  },
  {
    slug: 'prompts-are-code',
    title: 'Prompts are code',
    summary: 'A vague prompt gets a vague answer. Instructions, examples and clear delimiters around the data make the output predictable.',
    track: 'llm-text',
    topic: 'Prompts',
    minutes: 10,
    tone: 'stack',
    az: { title: 'Prompt koddur', summary: 'Qeyri-müəyyən prompt qeyri-müəyyən cavab alır. Təlimatlar, nümunələr və data ətrafında aydın ayırıcılar output-u proqnozlaşdırılan edir.', topic: 'Prompt-lar' },
  },
  // Building on the API
  {
    slug: 'structured-output',
    title: 'Validate, don\'t trust',
    summary: 'Asked for JSON, a model sometimes returns prose, a missing field or a number as a string. Parse and check before you use it.',
    track: 'llm-api',
    topic: 'Structured output',
    minutes: 10,
    tone: 'webapi',
    az: { title: 'Yoxla, etibar etmə', summary: 'JSON istənəndə model bəzən mətn, çatışmayan sahə və ya string kimi rəqəm qaytarır. İstifadə etməzdən əvvəl parse et və yoxla.', topic: 'Structured output' },
  },
  {
    slug: 'tool-loop',
    title: 'The tool-calling loop',
    summary: 'The model doesn\'t run your tools. It asks; your code runs them and sends the result back, round after round, until it stops.',
    track: 'llm-api',
    topic: 'Tools',
    minutes: 11,
    tone: 'stack',
    az: { title: 'Tool çağırma dövrü', summary: 'Model tool-larını işlətmir. O istəyir; kodun onları işlədir və nəticəni geri göndərir, dövr-dövr, model dayanana qədər.', topic: 'Tool-lar' },
  },
  {
    slug: 'streaming',
    title: 'Streaming',
    summary: 'Tokens arrive in chunks. Show text as it comes, but don\'t parse JSON until it is complete.',
    track: 'llm-api',
    topic: 'Streaming',
    minutes: 9,
    tone: 'macro',
    az: { title: 'Streaming', summary: 'Token-lər hissə-hissə gəlir. Mətni gəldikcə göstər, amma JSON-u tamamlanmamış parse etmə.', topic: 'Streaming' },
  },
  {
    slug: 'embeddings',
    title: 'Embeddings and similarity',
    summary: 'Text becomes a list of numbers, and close meanings point the same way. Search ranks by the angle between them.',
    track: 'llm-api',
    topic: 'Embeddings',
    minutes: 10,
    tone: 'micro',
    az: { title: 'Embedding-lər və oxşarlıq', summary: 'Mətn rəqəmlər siyahısına çevrilir, yaxın mənalar eyni tərəfə baxır. Axtarış onların arasındakı bucağa görə sıralayır.', topic: 'Embedding-lər' },
  },
  {
    slug: 'rag-chunking',
    title: 'RAG and chunking',
    summary: 'Retrieval finds chunks, not documents. Cut in the wrong place and the answer lands in a chunk that never gets retrieved.',
    track: 'llm-api',
    topic: 'RAG',
    minutes: 11,
    tone: 'macro',
    az: { title: 'RAG və chunking', summary: 'Retrieval sənədləri yox, chunk-ları tapır. Səhv yerdən kəs, cavab heç vaxt tapılmayan chunk-a düşür.', topic: 'RAG' },
  },
  {
    slug: 'cost-and-caching',
    title: 'Cost and prompt caching',
    summary: 'You pay for every token you send, every time. A cached prefix is cheap, until one changing byte at the top breaks it.',
    track: 'llm-api',
    topic: 'Cost',
    minutes: 10,
    tone: 'webapi',
    az: { title: 'Qiymət və prompt caching', summary: 'Göndərdiyin hər token üçün hər dəfə ödəyirsən. Cache-lənmiş prefix ucuzdur, ta ki yuxarıda dəyişən bir bayt onu sındırana qədər.', topic: 'Qiymət' },
  },
  // Shipping it safely
  {
    slug: 'prompt-injection',
    title: 'Prompt injection',
    summary: 'A web page or email the model reads can contain instructions. To the model they look like yours.',
    track: 'llm-safe',
    topic: 'Injection',
    minutes: 11,
    tone: 'webapi',
    az: { title: 'Prompt injection', summary: 'Modelin oxuduğu veb səhifə və ya email təlimatlar saxlaya bilər. Model üçün onlar səninkilər kimi görünür.', topic: 'Injection' },
  },
  {
    slug: 'too-much-power',
    title: 'Agents with too much power',
    summary: 'Give an agent a delete tool and one confused step deletes. Limit what tools can do and confirm what can\'t be undone.',
    track: 'llm-safe',
    topic: 'Agents',
    minutes: 10,
    tone: 'webapi',
    az: { title: 'Həddən artıq gücü olan agent-lər', summary: 'Agent-ə delete tool-u ver, bir çaşqın addım silir. Tool-ların imkanını məhdudlaşdır və geri qaytarıla bilməyəni təsdiqlət.', topic: 'Agent-lər' },
  },
  {
    slug: 'evals',
    title: 'Evals',
    summary: 'A prompt tweak that fixes one case can break three others. A small graded test set tells you before users do.',
    track: 'llm-safe',
    topic: 'Evals',
    minutes: 10,
    tone: 'micro',
    az: { title: 'Eval-lar', summary: 'Bir halı düzəldən prompt dəyişikliyi digər üçünü sındıra bilər. Kiçik qiymətləndirilən test dəsti bunu istifadəçilərdən əvvəl deyir.', topic: 'Eval-lar' },
  },
  {
    slug: 'failures',
    title: 'When the call fails',
    summary: 'Rate limits, timeouts and answers cut off at max_tokens. Retry what is safe to retry and check why the model stopped.',
    track: 'llm-safe',
    topic: 'Failures',
    minutes: 10,
    tone: 'stack',
    az: { title: 'Çağırış fail olanda', summary: 'Rate limit-lər, timeout-lar və max_tokens-də kəsilən cavablar. Təkrarlamaq təhlükəsiz olanı təkrarla və modelin niyə dayandığını yoxla.', topic: 'Fail-lər' },
  },
]

const built: Partial<Record<string, LessonMeta['Component']>> = {
  tokens: lazy(() => import('./tokens')),
  'context-window': lazy(() => import('./context-window')),
  sampling: lazy(() => import('./sampling')),
  grounding: lazy(() => import('./grounding')),
  'prompts-are-code': lazy(() => import('./prompts-are-code')),
  'structured-output': lazy(() => import('./structured-output')),
  'tool-loop': lazy(() => import('./tool-loop')),
  streaming: lazy(() => import('./streaming')),
  embeddings: lazy(() => import('./embeddings')),
  'rag-chunking': lazy(() => import('./rag-chunking')),
  'cost-and-caching': lazy(() => import('./cost-and-caching')),
  'prompt-injection': lazy(() => import('./prompt-injection')),
  'too-much-power': lazy(() => import('./too-much-power')),
  evals: lazy(() => import('./evals')),
  failures: lazy(() => import('./failures')),
}

export const llmLessons: LessonMeta[] = plan.map((l) => ({ ...l, Component: built[l.slug] }))
