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
 * Azerbaijani copy for "Traces and canary releases". Technical terms (trace, span, trace id, header, traceparent,
 * canary, rollout, rollback, SLO, error budget, sampling, request…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Bir request, üç servis',
    caption:
      'Checkout gateway → orders → payments yolu ilə gedir: 127.0.0.1-də üç http server. Request gateway-ə traceparent header-i olmadan çatır: onu ilk görən servis odur.',
  },
  {
    title: 'Trace-i başlat',
    caption:
      'Header olmadığı üçün gateway bütün request üçün 32 hex rəqəmli trace id, öz hissəsi üçün isə 16 rəqəmli span id yaradır. Onun span-inin parent-i yoxdur: o, köküdür.',
  },
  {
    title: 'traceparent ilə ötür',
    caption:
      'Gateway orders-i traceparent: 00-<trace id>-<öz span id-si>-01 ilə çağırır. Orders trace id-ni saxlayır, gateway-in span-ini parent kimi yazır və öz span id-sini yaradır.',
  },
  {
    title: 'Bir səviyyə aşağı',
    caption:
      'Orders payments-ə qarşı eynisini edir, payments isə aldığı header-i çap edir: eyni trace id və parent kimi orders-in span id-si. Sondakı 01 deyir ki, bu trace sampled-dir, onu yaz.',
  },
  {
    title: 'Span-lər içəridən bayıra bitir',
    caption:
      'Hər servis cavab verəndə öz span-ini yazır: əvvəl payments, sonra orders, sonra gateway. Müddətlər saxta saatdan gəlir, yəni payments-in 180 ms işi modeldir, gözlənilmir.',
  },
  {
    title: 'Parent id-lər ağac qurur',
    caption:
      'Span-lər istənilən sırayla, istənilən prosesdən gəlir. Onları birləşdirən parent id-lərdir: parent-i olmayan span-dən başla və onun övladlarını içəri sürüşdürərək payments-ə qədər çap et.',
  },
  {
    title: 'Vaxt hara getdi',
    caption:
      'Hər span-dən övladlarını çıx: gateway özü 5 ms, orders 20, payments 180 ms sərf edib. Request id bu sətirləri tapardı; payments-in yavaş hissə olduğunu isə yalnız ağac deyir.',
  },
  {
    title: 'Canary 5% götürür',
    caption:
      'İndi payments-in yeni versiyası, v2, v1-in yanında deploy olunur. Router hər request-i seeded 5% ehtimalla v2-yə göndərir: 2000-dən 88-i. Hər iki versiyanın xəta faizi modeldir.',
  },
  {
    title: 'Xətaları say',
    caption:
      'v1 1912 request-dən 1-ində, v2 isə 88-dən 7-sində fail oldu. SLO deyir ki, 99.5% uğurlu olmalıdır, yəni error budget request-lərin 0.5%-idir, v2 isə onu on altı dəfə sürətlə xərcləyir.',
  },
  {
    title: 'Budget aşılıb: rollback',
    caption:
      '0.005 budget-ə qarşı 0.080 xəta faizi: rollout dayanır və v2 daha trafik almır. 7 request fail oldu; hamıya göndərilsəydi, eyni bug təxminən 80-ni fail edərdi (quiz 3).',
  },
]

export const legend = [
  'diqqətdə olan request və ya span',
  'saxlanan: trace id, say',
  'ötürülüb / sağlamdır',
  'fail olub / budget-i aşıb',
  'bitib, dayandırılıb',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Request id hansı sətirlərin bir request-ə aid olduğunu deyir. <Term>Trace</Term> isə onların bir-birinə necə
          bağlandığını da deyir: hər servis işin öz hissəsi üçün bir <Term>span</Term> yazır, öz id-si, onu çağıran
          span-in id-si və nə qədər çəkdiyi ilə. Id-lər bir header-də gedir,{' '}
          <Code>traceparent: 00-&lt;trace id&gt;-&lt;parent span id&gt;-01</Code>, parent id-lər isə span-ləri vaxtın
          hara getdiyini göstərən ağaca çevirir. <Term>Canary</Term> release haqqında qərar üçün eyni cür sübutdan
          istifadə edir: trafikin kiçik hissəsini yeni versiyaya göndər, onu SLO-nun icazə verdiyi ilə ölç, budget-i
          çox tez xərcləyəndə rollout-u dayandır.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Trace id">
            kənarda bir dəfə yaradılır, 32 hex rəqəm, request-in toxunduğu hər servisdə eynidir.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Span">
            bir servisin hissəsi: öz 16 rəqəmli id-si, parent-inin id-si, başlanğıc və müddət. Onun öz vaxtı müddətindən
            övladlarının müddətini çıxanda qalandır.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Canary">
            v2 v1-in yanında işləyir və request-lərin kiçik payını alır (burada 5%). Rəqəmlər başqa şey deyənə qədər
            qalan hər şey v1-də qalır.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Error budget">
            SLO-nun fail olmasına icazə verdiyi pay: 99.5% uğur request-lərin 0.5%-i deməkdir. Bundan tez fail olan
            canary iclassız rollback olunur.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Gələn və gedən HTTP-ni OpenTelemetry instrument etsin, ki, hər çağırış hər yerdə ayrıca kod yazmadan traceparent daşısın.',
            'Öz header-lərini və ya mesajlarını quran hər client və queue trace context-i də köçürməlidir (quiz 2).',
            'Trace id-ni hər log sətrinə yaz, ki, span öz log-larına, log sətri isə öz trace-inə aparsın.',
            'Sampling qərarını (01 flag-ı) kənarda ver, ondan sonrakı hər servis həmin qərara əməl etsin.',
            'Canary kifayət qədər request-ə xidmət etməyincə onu qiymətləndirmə: bir neçə onluq request 2%-lik bug-ı göstərə bilməz (quiz 1).',
            'Canary-ni eyni zaman pəncərəsində v1 ilə müqayisə et, həm xətalara, həm latency percentile-lərinə görə, və rollback-i avtomatik et.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Qərar üçün çox az request">
            Gecə trafikinin 1%-ində canary 30 request görə bilər. 2%-lik bug çox vaxt onların heç birini fail etmir və
            rollout davam edir (quiz 1). Yalnız müddət yox, minimum request sayı da təyin et.
          </Trap>
          <Trap title="Trace-i itirən səliqəli client">
            Öz header-lərini quran ortaq fetch wrapper növbəti servisdə yeni trace başladır. Heç nə fail olmur; trace
            sadəcə tez bitir və yavaş çağırış onda yoxdur (quiz 2).
          </Trap>
          <Trap title="Versiya dəyişən istifadəçilər">
            Canary-ni hər request üçün seçmək bir istifadəçini növbə ilə v1-ə və v2-yə göndərir. v2 səhifənin görünüşünü
            və ya yazdığı datanı dəyişirsə, user id-nin hash-i ilə seç və hər iki versiya bir-birinin datasını oxuya
            bilsin (bax:{' '}
            <LessonLink course="ship" slug="two-versions-at-once">
              Eyni anda iki versiya
            </LessonLink>
            ).
          </Trap>
          <Trap title="Console nə göstərir">
            Üç servis 127.0.0.1-də real W3C <Code>traceparent</Code> ötürən real <Code>http</Code> server-lərdir, amma
            id-lər seeded generator-dan gəlir (realda təsadüfidir), müddətlər saxta saatdan, v1 və v2 isə seeded dövrdə
            hərəsi bir model xəta faizidir. Real sistemlər OpenTelemetry SDK-nı Jaeger və ya Tempo kimi backend ilə,
            canary üçün isə rollout controller-i (Argo Rollouts, Flagger) işlədir. Log-lardakı id-lər{' '}
            <LessonLink course="ship" slug="request-ids">
              Request id-lər və trace-lər
            </LessonLink>{' '}
            dərsində, alert kimi budget-lər{' '}
            <LessonLink course="ship" slug="alerts">
              Önəmli alert-lər
            </LessonLink>{' '}
            dərsində, latency isə{' '}
            <LessonLink course="ship" slug="percentiles">
              Orta yox, percentile-lər
            </LessonLink>{' '}
            dərsindədir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bu canary config-ini approve edərdinmi? v2 10 dəqiqəlik gecə trafikinin 1%-ini alır və xəta faizi 0.5% budget daxilindədirsə promote olunur. v2-də request-lərin 2%-ini fail edən bug var. Nə baş verir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. 3000 request-in 1%-i təxminən 30-dur (bu run-da 29), 2%-lik bug ilə onların heç birinin fail olmaması ehtimalı 0.98^29, təxminən 56%-dir. Bu run-da heç biri fail olmadı, ona görə sınıq v2 promote olunur. İstənilən qərardan əvvəl minimum canary request sayı tələb et (0.5% budget üçün yüzlərlə)."
          />
          <Quiz
            filename="predict.mjs"
            question="Orders indi payments-i öz header-lərini quran ortaq HTTP client ilə çağırır. Hər servis nə yazır?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Payments parent-siz yeni trace, t4, başladır. Bir checkout indi iki trace-dir və gateway-in ağacı orders-də bitir. Ortaq client çağıranın header-lərini ötürməlidir; OpenTelemetry-nin instrument olunmuş fetch-i traceparent-i sənin yerinə əlavə edir."
          />
          <Quiz
            filename="predict.js"
            question="Eyni 2000 request və v2-dəki eyni bug, 5%-lik canary-yə və ya birdən hamıya göndərilir. Neçə request fail olur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Canary ilə 8 (7-si v2-də, 1-i v1-də), hamı v2 alanda isə 80. Canary bug-ı kiçiltmir; o, kimsə və ya nəsə qərar verənə qədər neçə request-in onunla qarşılaşacağını məhdudlaşdırır."
          />
        </div>
      </Section>
    </Article>
  )
}
