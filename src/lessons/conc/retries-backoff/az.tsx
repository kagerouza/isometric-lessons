import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Retries with backoff and jitter". Technical terms (retry, backoff, jitter, tick, client,
 * server, request, limit, cap, Retry-After, idempotency key, circuit breaker…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'On client, bir çətinlik çəkən server',
    caption:
      'Saxta saat: hər tick bir saniyədir. Server tick 0 və 1-də işləmir. Ondan sonra tick başına 4 request-ə cavab verir; daha çox olsa, həmin tick-dəki hər request 503 alır.',
  },
  {
    title: 'Dərhal retry',
    caption:
      'Onu da tick 0-da çağırır və uğursuz olur. Bir tick sonra retry eyni onu tick 1-də, sonra tick 2-də yenə göndərir. Server qayıdıb, amma 10 request 4-dən çoxdur, ona görə onu da yenə uğursuz olur.',
  },
  {
    title: 'Retry storm',
    caption:
      'Hər tick eyni on request gətirir və server heç vaxt limitinin altına düşmür. Kəsinti tick 2-də bitdi; retry-lar onu davam etdirdi. 14 tick-də heç kim keçə bilmir.',
  },
  {
    title: 'Exponential backoff',
    caption:
      'İndi hər client 1-ci, 2-ci, 3-cü, 4-cü uğursuzluqdan sonra 1, 2, 4, 8 tick gözləyir. Server-ə bərpa olmaq üçün sakit tick-lər qalır və ümumi request sayı azalır.',
  },
  {
    title: 'Addım-addım backoff',
    caption:
      'Amma onu da eyni anda uğursuz oldu və eyni gözləməni hesablayır, ona görə birlikdə qayıdırlar: tick 3-də on, tick 7-də on. Hər dalğa limitdən yuxarıdır. Yenə heç kim keçmir.',
  },
  {
    title: 'Full jitter',
    caption:
      'Full jitter 1 ilə 2ⁿ tick arasında təsadüfi gözləmə seçir. Birlikdə uğursuz olan client-lər indi fərqli tick-lərdə qayıdır: tick 1-də 5, tick 2-də 7. Hələ çoxdur, amma yayılır.',
  },
  {
    title: 'Limitin altında',
    caption:
      'Tick 3-dən etibarən heç bir tick-də 4-dən çox request yoxdur, ona görə hər birinə cavab verilir: 2, 3, 3 və 1 client bitirir. Təsadüf bir böyük dalğanı serverin öhdəsindən gələ biləcəyi axına çevirdi.',
  },
  {
    title: 'Hamı keçir',
    caption:
      'Son client, şansı gətirməyən, tick 10-da bitirir. Ondan on, storm-un dörd tick-də göndərdiyindən az request ilə. Real kodda gözləməyə və cəhd sayına cap qoy.',
  },
]

export const legend = [
  'indi işləyən policy',
  'server işləyir, limiti ilə',
  'cavab verilən request-lər / hamı bitirib',
  'uğursuz request-lər, server işləmir, retry storm',
  'sakit tick / hələ işlədilməyib',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Retry növbəti cəhdin daha yaxşı keçəcəyinə mərcdir. O, yalnız arada nəsə dəyişirsə qazanır, yüklənmiş server
          üçün isə dəyişməli olan yükdür. Dərhal retry edən client-lər öz retry-larını uğursuzluğa səbəb olan trafikin
          üstünə əlavə edir: <Term>retry storm</Term>. <Term>Exponential backoff</Term> serverə vaxt verir,{' '}
          <Term>full jitter</Term> (sıfırla backoff arasında təsadüfi gözləmə) isə birlikdə uğursuz olan client-lərin
          birlikdə qayıtmasının qarşısını alır.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="Yalnız uğurlu ola biləni retry et">
            timeout-lar, connection reset-ləri, 503 və 429 sonra daha yaxşı keçə bilər. 400, 402 və ya 404 hər dəfə eyni
            cür uğursuz olacaq; onu retry etmək sadəcə xətanı təkrarlayır.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Hər dəfə daha uzun gözlə">
            <Code>min(cap, base × 2ⁿ)</Code> gözləməni məhdudlaşdırır; cap onun sonsuz böyüməsinin qarşısını alır. Server{' '}
            <Code>Retry-After</Code> header-i göndərirsə, ona əməl et.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Sonra təsadüfiləşdir">
            <Code>random() × bound</Code>. Çox client, bir pis saniyə: jitter dalğanı serverin hesablandığı axına
            qaytaran şeydir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Nəyin retry oluna bildiyinə hər şeyi tutaraq yox, xətaya baxaraq qərar ver.',
            'Full jitter ilə exponential backoff et, həm gözləməyə, həm cəhd sayına cap qoy.',
            'Yalnız təkrarlanması təhlükəsiz olan əməliyyatları retry et; pul çıxan POST-a əvvəlcə idempotency key lazımdır.',
            'Bir qatda retry et. Hər biri 3 dəfə cəhd edən üç qat bir çağırış üçün 27 request göndərir.',
            'Sonuncu xəta ilə təslim ol ki, çağıran səbəbi görsün, və neçə cəhd çəkdiyini log et.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Jitter-siz backoff">
            Eyni anda uğursuz olan client-lər eyni gözləmələri hesablayır və birlikdə gəlməyə davam edir, backoff
            işində göründüyü kimi. Sabit gecikmələr (“hər 2 s-dən bir retry”) daha da pisdir.
          </Trap>
          <Trap title="Uğurlu olmuş timeout-u retry etmək">
            <LessonLink course="conc" slug="timeouts">Timeout</LessonLink> nəticənin naməlum olduğunu bildirir. Ödənişi
            retry etmək yalnız server təkrarı tanıyırsa təhlükəsizdir, yəni{' '}
            <LessonLink course="conc" slug="idempotency-keys">idempotency key</LessonLink> ilə.
          </Trap>
          <Trap title="Tamamilə çökmüş serverə retry-lar">
            Backoff yükü yayır, amma yenə qapını döyür. Çağırışların çoxu uğursuz olanda bir müddət çağırmağı dayandır:
            bu, <LessonLink course="conc" slug="circuit-breakers">circuit breaker</LessonLink>-dir.
          </Trap>
          <Trap title="Console nə göstərir">
            Real trafik yox, simulyasiya: saxta saatın tick-ləri üzərində loop, 4-dən çox request alanda bütün tick-i
            uğursuz edən server, tam tick-lərlə gözləmələr (ən azı bir) və seeded generator-dan jitter, ona görə nəticə
            hər dəfə eynidir. Real server-lər daha tədricən zəifləyir, amma üç işin forması eynidir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Kartdan pul çıxan çağırış ətrafındakı bu retry helper-ini təsdiqləyərdinmi?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. Rədd edilmiş kart hər dəfə eyni cür uğursuz olur, amma retry() charge-ı dörd dəfə çağırır, çünki hər xətanı cəhdlər arasında gözləmədən retry edir. Yalnız retry oluna bilən xətaları retry et, jitter ilə backoff et və idempotency key ilə ödə."
          />
          <Quiz
            filename="predict.js"
            question="Helper indi yalnız 503 və 429-u retry edir. Nə çap olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="flaky iki dəfə retry oluna bilən 503 ilə uğursuz olur və 3-cü çağırışda cavab verir. declined ilk çağırışda retry oluna bilməyən 402 ilə uğursuz olur, ona görə retry yenidən cəhd etmək əvəzinə dərhal rethrow edir."
          />
          <Quiz
            filename="predict.js"
            question="İlk altı gözləmənin yuxarı həddi saniyə ilə nədir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="base × 2ⁿ 1 s-dən ikiqat artır və cap onu 5-ci cəhddən 10 s-də saxlayır. Full jitter sonra hər həddin altında təsadüfi vaxt gözləyir, ona görə orta gözləmə onun yarısıdır."
          />
        </div>
      </Section>
    </Article>
  )
}
