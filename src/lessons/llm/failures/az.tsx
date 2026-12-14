import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "When the call fails". Technical terms (rate limit, retry, retry-after, backoff, jitter, timeout,
 * stop_reason, max_tokens, SDK, idempotency key, tool…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Üç fail, sonra qısa cavab',
    caption:
      'Fake API ardıcıl üç dəfə fail olur: “3 s sonra yenidən cəhd et” deyən 429 rate limit, 529 overloaded və timeout. Sonra cavab verir, amma max_tokens 3-dür, cavaba isə 4 lazımdır.',
  },
  {
    title: 'Naive: dərhal retry',
    caption:
      'Naive loop hər şeyi tutur və dərhal yenidən çağırır. Dörd çağırış eyni ana düşür: rate limit və overload aradan qalxmağa imkan tapmamış yenidən vurulur.',
  },
  {
    title: 'Kəsilmiş cavab tam görünür',
    caption:
      'Dördüncü çağırış stop_reason "max_tokens" ilə uğurlu olur. Naive kod ona baxmır və “Order 42 ships”-i bütöv cavab kimi çap edir. Heç bir xəta olmadı; cavab sadəcə səhvdir.',
  },
  {
    title: 'retry-after-a hörmət et',
    caption:
      'Düzəldilmiş call təzə API ilə başlayır. 429 retry-after: 3 daşıyır, ona görə düz o qədər gözləyir. Kvotanın nə vaxt dolduğunu server bilir; daha qısa təxmin sadəcə yeni 429 gətirir.',
  },
  {
    title: 'Backoff, jitter ilə',
    caption:
      '529-da retry-after yoxdur, ona görə gözləmə 2ⁿ saniyə vurulsun 0.5 ilə 1 arası təsadüfi əmsaldır: burada 3.2 s. Jitter birlikdə fail olan client-ləri səpələyir ki, hamısı birlikdə qayıtmasın (quiz 3).',
  },
  {
    title: 'Timeout burada retry oluna bilər',
    caption:
      'Timeout baza gözləməni yenə ikiqat edir: 5.8 s. Retry təhlükəsizdir, çünki təkcə model çağırışı heç nəyi dəyişmir. Tool email göndərəndən sonra bütün run-ı retry etmək onu iki dəfə göndərir (quiz 2).',
  },
  {
    title: 'Cəhdlərə limit qoy',
    caption:
      'maxAttempts 4-dür: dördüncü fail retry olunmaz, throw olunardı. Rəsmi SDK artıq backoff ilə iki dəfə retry edir, ona görə onun ətrafında belə loop cəhdləri vurur (quiz 1). Bir qat işlət.',
  },
  {
    title: 'Niyə dayandığını yoxla',
    caption:
      'Dördüncü cəhd uğurludur və düzəldilmiş kod mətni oxumazdan əvvəl stop_reason-u oxuyur. "max_tokens" cavabın kəsildiyi deməkdir: uğurlu status, natamam cavab.',
  },
  {
    title: 'Təkrar yox, daha çox yer ver',
    caption:
      'Eyni request-i yenidən göndərsən, eyni yerdən kəsiləcək. Düzəliş max_tokens-i 6-ya qaldırır və cavab stop_reason "end_turn" ilə bütöv gəlir.',
  },
  {
    title: 'On iki saniyədə beş çağırış',
    caption:
      'Naive: bir anda dörd çağırış və səhv cavab. Düzəldilmiş: fake clock-da 12 s-yə yayılmış beş çağırış və bütöv cavab. Hər gözləmə seçilib, limitlənib və çap olunub, ona görə cədvəli görürsən.',
  },
]

export const legend = [
  'yolda olan cəhd və ya yoxlama',
  'sakit duran request, cəhdlər və token-lər',
  'tam cavab / düzəliş',
  'fail və ya kəsilmiş cavab',
  'hələ siyasət yoxdur',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Model çağırışı məşğul, paylaşılan servisə gedən network çağırışıdır, ona görə də onun kimi fail olur: rate
          limit-lər, overload, timeout-lar. Üstəlik lazım olanı vermədən “uğurlu” ola bilər: <Code>stop_reason</Code>-u{' '}
          <Code>max_tokens</Code> olan 200 cümlənin ortasında kəsilmiş cavab daşıyır. Fail-i idarə etmək hər çağırışda iki
          ayrı sual deməkdir: <Term>yenidən cəhd edimmi</Term>, gəlibsə, <Term>bitibmi</Term>? Ümumi pattern-lər
          Concurrency kursunun <LessonLink course="conc" slug="retries-backoff">retries and backoff</LessonLink> və{' '}
          <LessonLink course="conc" slug="timeouts">timeouts</LessonLink> dərslərindədir; bu dərs model API-lərinə xas
          olan haqqındadır.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="Retry olunan fail-lər">
            429 (rate limit, <Code>retry-after</Code> header-i ilə), 529 (overloaded), 500-lər və timeout-lar bir cəhdə
            dəyər. 400 (səhv request) və 401 (səhv key) hər dəfə eyni cür fail olacaq.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Gözlə, sonra cəhd et">
            <Code>retry-after</Code> varsa ona əməl et; yoxdursa təsadüfi jitter ilə eksponensial backoff et və cəhd
            sayına limit qoy. Yalnız bir retry qatı: SDK-da artıq biri var.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="stop_reason-u yoxla">
            <Code>end_turn</Code> bitmiş cavabdır. <Code>max_tokens</Code> kəsilib: limiti qaldır və ya daha azını istə,
            onu tam kimi göstərmə. <Code>refusal</Code> və <Code>tool_use</Code> öz idarəsini tələb edir.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Effektləri yox, çağırışları retry et">
            Model çağırışı heç nəyi dəyişmir, ona görə təkrarlamaq təhlükəsizdir. Email göndərmiş və ya kartdan pul çəkmiş
            tool belə deyil: history-ni saxla və yalnız fail olan çağırışı retry et.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            '429, 529, 5xx və timeout-ları retry et; 400 və 401-də dərhal fail ol.',
            'Cavabda retry-after varsa onu işlət; yoxdursa jitter ilə eksponensial backoff və maksimum cəhd sayı.',
            'Retry-ı SDK-ya burax (maxRetries, client-də timeout) və ya onun retry-larını söndür və özününkünü yaz: heç vaxt hər ikisini.',
            'Mətndən əvvəl stop_reason-u oxu. max_tokens-i natamam cavab kimi qəbul et, heç vaxt cavabın özü kimi yox.',
            'Çağırış fail olanda söhbəti və tool nəticələrini saxla; bütün agent run-ı yox, fail olan model çağırışını retry et.',
            'Side effect-li tool-lara idempotency key ver ki, təkrar heç nə etməsin.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Retry-lar vurulur">
            Rəsmi SDK default olaraq iki dəfə retry edir. Onu öz üç cəhdlik loop-una büksən, overload olmuş API hər
            istifadəçi hərəkətinə doqquz request alır (quiz 1), hamısı sənin app-indən, ən pis anda. Retry storm belə
            başlayır.
          </Trap>
          <Trap title="İki dəfə göndərilən email">
            Agent run-ın ikinci model çağırışı timeout olsa və bütün run-ı retry etsən, ondan əvvəlki hər tool yenidən
            işləyir (quiz 2). Əlindəki history ilə tək çağırışı retry et və side effect-ləri idempotent et: bax{' '}
            <LessonLink course="conc" slug="idempotency-keys">idempotency keys</LessonLink>.
          </Trap>
          <Trap title="Kəsilmiş JSON">
            Structured output-da <Code>max_tokens</Code> JSON-u da kəsir və <Code>JSON.parse</Code> əsl səbəbdən uzaq,
            çaşdırıcı syntax error atır. Əvvəl <Code>stop_reason</Code>-u yoxla, xəta nə baş verdiyini desin.
          </Trap>
          <Trap title="Console nə göstərir">
            API təqliddir: sabit ardıcıllıqla fail olur, sonra cavab verir, max_tokens çox kiçik olanda kəsilir
            (burada bir söz bir token sayılır). Vaxt fake clock-dur, ona görə 12 saniyə əslində keçmir, jitter isə seed-li
            generator-dan gəlir. <Code>@anthropic-ai/sdk</Code>-da retry qatı daxildir:{' '}
            <Code>new Anthropic(&#123; maxRetries: 2, timeout: 60_000 &#125;)</Code>, sonra{' '}
            <Code>client.messages.create(&#123; model: 'claude-opus-5-5', max_tokens, messages &#125;)</Code> yalnız öz
            retry-larından sonra throw edir; qaytardığının <Code>stop_reason</Code>-unu yoxla.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Fake SDK, real olan kimi, default olaraq iki dəfə retry edir. Kimsə onu üç dəfəlik loop-a büküb. API overload olub. O neçə request alır?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Hər xarici cəhd üç SDK cəhdidir və üç xarici cəhd var: onsuz da overload olmuş servisə 9 request. Bir qat saxla: maxRetries ilə tənzimlənən SDK retry-ları və ya maxRetries: 0 ilə özününkü."
          />
          <Quiz
            filename="predict.js"
            question="Bu pull request-i approve edərdinmi? Nəsə fail olsa bütün agent run-ı retry edir. Modelin ikinci çağırışı bir dəfə timeout olur. İstifadəçi nə görür və neçə email getdi?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Xeyr. Birinci run email-i göndərdi, sonra model çağırışı timeout oldu. withRetry bütün run-ı istifadəçinin sualından yenidən başlatdı, model yenə send_email istədi və Ana hesab-fakturanı iki dəfə aldı. Cavab qaydasında görünür. Yalnız fail olan model çağırışını history saxlanılmış halda retry et və send_email-ə idempotency key ver."
          />
          <Quiz
            filename="predict.js"
            question="Yüz client eyni anda 529 alır və hər biri bir dəfə retry edir. Sabit 1 s gözləmə ilə və tam jitter ilə bir 100 ms-lik slot-a ən çox neçə retry düşür?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Sabit gözləmə ilə hər 100-ü eyni anda qayıdır və API-ni yenidən overload edir. Jitter ilə onlar iki saniyəyə yayılır və ən sıx 100 ms-lik slot-da 9 olur. Dəqiq rəqəm seed-dən asılıdır; məsələ yayılmadadır."
          />
        </div>
      </Section>
    </Article>
  )
}
