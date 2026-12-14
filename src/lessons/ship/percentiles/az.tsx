import type { StepCopy } from '../../../components/LessonPlayer'
import {
  Article,
  Code,
  KeyItem,
  KeyList,
  LessonLink,
  Rules,
  Section,
  Term,
  Trap,
  Traps,
} from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Percentiles, not averages". Technical terms (latency, percentile, p50/p95/p99, mean,
 * histogram, request, dashboard, alert, timeout…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Uydurma trafik, hər run-da eyni',
    caption:
      'Real request-lərin yerinə seeded generator işləyir, ona görə hər run eyni latency-ləri görür və səhifədəki rəqəmlər heç vaxt dəyişmir.',
  },
  {
    title: 'İki növ request',
    caption:
      'Request-lərin çoxu 40–70 ms çəkir. Əllidən biri yavaş yola düşür: soyuq cache, lock, yavaş dependency. Onlar iki-üç saniyə çəkir.',
  },
  {
    title: 'Min request',
    caption:
      'Nümunə min latency yazır: 980 sürətli və 20 yavaş. Dashboard-dakı rəqəm məhz bu siyahını xülasə etməyə çalışır.',
  },
  {
    title: 'Orta',
    caption:
      'Mean 122 ms-dir. Heç bir request 122 ms-ə yaxın çəkməyib: bu, 50 ms ilə 2.5 s-nin heç kimi təsvir etməyən qarışığıdır.',
  },
  {
    title: 'Median',
    caption:
      'p50 siyahını sıralayıb ortadakı dəyəri götürür: 56 ms. Request-lərin yarısı daha sürətli olub. O, adi halı deyir, yavaş hal haqqında heç nə demir.',
  },
  {
    title: 'p95 hələ də yaxşı görünür',
    caption:
      'p95 request-lərin 95%-nin keçmədiyi dəyərdir: 69 ms. Yavaş 2% ondan yuxarıdadır, ona görə bu rəqəm də onları görmür.',
  },
  {
    title: 'p99 onları tapır',
    caption:
      'p99 2560 ms-dir. Yüz request-dən biri ondan yavaşdır. Maraqlandığın problemdən aşağıya çatan percentile-i seç.',
  },
  {
    title: 'Səhifələr çox request edir',
    caption:
      'Səhifə 20 request gözləyir. Hər birində 2% şans toplanır: səhifə yüklənmələrinin 31.6%-i ən azı bir yavaş request-ə düşür. Sənin p99-un çox istifadəçinin adi halıdır.',
  },
  {
    title: 'İki server',
    caption:
      'İndi trafik bölünüb. a server-i 900 request alır və yavaş yolu var; b server-i 100 request alır və həmişə sürətlidir. Hər biri öz p99-unu göstərir.',
  },
  {
    title: 'Percentile-lərin ortası',
    caption:
      'Dashboard ikisinin ortasını götürür: 1186.5 ms. Bu rəqəm nə hansısa request-ə, nə də hansısa server-ə aiddir. Percentile-lərin ortası alınmır.',
  },
  {
    title: 'Data-nı birləşdir, sonra sırala',
    caption:
      'Bütün request-lərin real p99-u 2222 ms-dir. Server-ləri birləşdirmək üçün xam data-nı və ya histogram-ları birləşdir, sonra percentile-i bir dəfə hesabla.',
  },
]

export const legend = [
  'diqqətdəki rəqəm və ya request',
  'saxlanmış xam data',
  'sürətli / düzgün rəqəm',
  'yavaş və ya yalan deyən rəqəm',
  'problemi gizlədən rəqəm',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Latency bir rəqəm deyil, <Term>paylanmadır</Term>: request-lərin çoxu tezdir, bir neçəsi isə çox yavaşdır.
          Xülasə rəqəmi onun bir nöqtəsini seçir. Mean iki qrupu heç kimin görmədiyi dəyərə qarışdırır; median adi
          request-i təsvir edir; p99 kimi yüksək percentile isə yavaş quyruğu təsvir edir, istifadəçilərin əsəbiləşdiyi
          və pis deploy-un ilk göründüyü yer də oradır.
        </p>
        <KeyList>
          <KeyItem swatch="bg-neutral" name="Mean">
            bir neçə yavaş request onu yuxarı çəkir, amma yenə onlardan aşağı qalır. Quyruq böyüyəndə dəyişir, amma
            yavaşların nə qədər yavaş olduğunu deyə bilmir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="p50 (median)">
            request-lərin yarısı daha sürətli olub. “Ümumiyyətlə sürətlidirmi?” sualı üçün yaxşıdır, quyruğu görmür.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="p99">
            yüz request-dən biri daha yavaşdır. 20 request edən səhifə təxminən hər beş yüklənmədən birində bu quyruğa
            düşür, ona görə p99 çox istifadəçinin hər girişdə hiss etdiyidir.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Birləşdirmək">
            iki qrupun percentile-lərinin ortası alınmır və toplanmır. Xam dəyərləri və ya histogram bucket-lərini
            birləşdir, sonra percentile-i bir dəfə hesabla.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Vacib olan hər endpoint üçün p50 və p99-u (və ya p95-i) izlə, heç vaxt təkcə mean-i yox.',
            'Latency-ni histogram kimi yaz (Prometheus histogram-ları, HDR histogram-lar, OpenTelemetry) ki, server-ləri və zaman pəncərələrini birləşdirmək mümkün olsun.',
            'Server-lər, region-lar və ya dəqiqələr üzrə percentile-lərin ortasını heç vaxt alma. Bucket-ləri birləşdir, sonra hesabla.',
            'Uğursuz və timeout olan request-lərin də latency-sini, imtina etdikləri anla yaz.',
            'Request-lərlə yox, səhifələrlə düşün: n request gözləyən səhifə onlardan hər hansı biri yavaşdırsa, yavaşdır.',
            'Deploy-dan əvvəl və sonra eyni endpoint-də, eyni pəncərədə eyni percentile-i müqayisə et.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Ən yavaş request-ləri atmaq">
            Timeout-lar latency-siz error kimi yazılırsa, percentile onlarsız hesablanır və məhz ən pis anda əla görünür
            (quiz 2).
          </Trap>
          <Trap title="Percentile-lərin percentile-i">
            Hər dəqiqə üçün “p99” göstərib sonra dəqiqələrin saatlıq ortasını alan dashboard iki server-in ortasını
            almaqla eyni problemə malikdir. Bütün pəncərə üzrə alətin histogram funksiyalarını işlət (Prometheus-da{' '}
            <Code>histogram_quantile</Code>).
          </Trap>
          <Trap title="Az nümunə">
            50 request-in p99-u sadəcə ən yavaşıdır. Az trafikli endpoint-lərdə yüksək percentile-in mənası olması üçün
            daha uzun pəncərə lazımdır.
          </Trap>
          <Trap title="Console nə göstərir">
            Latency-lər real request-lərdən yox, nümunədəki seeded generator-dan gəlir, percentile isə sıralanmış
            siyahıda nearest-rank üsuludur. Real alətlər histogram bucket-lərinin içində interpolyasiya edir, ona görə
            onların rəqəmləri yaxındır, amma eyni deyil. Timeout-ların özü Concurrency kursundakı{' '}
            <LessonLink course="conc" slug="timeouts">
              Timeouts
            </LessonLink>{' '}
            dərsindədir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bu alert-i approve edərdinmi? Orta checkout latency-si 500 ms-i keçəndə on-call-u çağırır. Checkout-ların 4%-i ödəniş provayderini 2.5 s gözləyir. Alert işə düşürmü?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. İstifadəçilərin 4%-i iki yarım saniyə gözləyir, mean isə cəmi 172 ms-dir, ona görə alert susur. Əvəzində yüksək percentile-ə (p99 1 s-dən çox) və ya yavaş request-lərin payına alert qur."
          />
          <Quiz
            filename="predict.js"
            question="1 s-dən uzun request-lər timeout olur. Handler onları error kimi sayır və latency yazmır. Dashboard-un p99-u nə deyir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="70 ms: hər yavaş request percentile hesablanmamışdan əvvəl atıldı, ona görə quyruq yox oldu. Timeout olan request-i imtina etdiyi vaxtla yaz və ya onu istənilən bucket-dən yavaş say."
          />
          <Quiz
            filename="predict.js"
            question="API-nin p99-u 2 s-dir, yəni hər çağırışın yavaş olma şansı 1%-dir. Dashboard səhifəsi 50 çağırış edir və hamısını gözləyir. Səhifə yüklənmələrinin hansı hissəsi yavaşdır?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="1 − 0.99⁵⁰ ≈ 39%. Fan-out nadir quyruğu adi təcrübəyə çevirir. Çağırışların sayını azalt və ya quyruğun özünü qısalt."
          />
        </div>
      </Section>
    </Article>
  )
}
