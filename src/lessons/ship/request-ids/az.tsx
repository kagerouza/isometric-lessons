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
 * Azerbaijani copy for "Request ids and traces". Technical terms (request id, header, AsyncLocalStorage, queue,
 * worker, job, log, load balancer, tracing, span…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Request id ilə gəlir',
    caption:
      'Load balancer (burada son sətir) hər gələn request-ə x-request-id header-ində id verir. Bu request üçün yazılan hər log sətri onu daşımalıdır.',
  },
  {
    title: 'Handler id-nin içində işləyir',
    caption:
      'serve() header-i oxuyur və als.run çağırır. AsyncLocalStorage id-ni handler-in başlatdığı hər şey üçün, await-lər boyunca saxlayır, ona görə log() onu ötürmədən tapır.',
  },
  {
    title: 'Id sərhəddə dayanır',
    caption:
      'Stock servisinə ilk çağırış header göndərmir. Id bu process-in yaddaşında yaşayır; başqa process onu görə bilmir. Stock servisi yeni id altında log yazır.',
  },
  {
    title: 'Onu ötür',
    caption:
      'İkinci çağırış id-ni header-ə köçürür. İndi stock servisinin sətrində eyni id var və bir axtarış bu request üçün hər iki servisin sətirlərini tapır.',
  },
  {
    title: 'Queue-ya',
    caption:
      'Handler queue-ya job qoyur və id onunla data kimi gedir. Process boot olanda başlamış worker onu götürəcək.',
  },
  {
    title: 'Worker-in id-si yoxdur',
    caption:
      'Worker log yazır və "-" alır. AsyncLocalStorage bura gətirən çağırış və await zəncirini izləyir, worker-in zənciri isə request-də yox, boot-da başlayıb.',
  },
  {
    title: 'Onu job-dan bərpa et',
    caption:
      'Düzəliş: worker hər job-u job-un daşıdığı id ilə als.run içində işlədir. Cron job-lar, retry-lar və message consumer-lər də eyni addıma ehtiyac duyur.',
  },
  {
    title: 'Cavab',
    caption:
      'Handler-ə qayıdanda üç await-dən sonra da id yerindədir. Request 201 ilə bitir.',
  },
  {
    title: 'Bir id-ni axtar',
    caption:
      'Log-larda r-7f3 axtarışı indi üç yerdən dörd sətir tapır. "new" və "-" sətirləri də bu request-ə aiddir, amma onları ona heç nə bağlamır.',
  },
]

export const legend = [
  'indi yazılan sətir',
  'id daşıyan mesaj',
  'request-in id-si olan sətir',
  'onu itirmiş sətir',
  'işi bitib',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Bir istifadəçi hərəkəti bir neçə process-də log sətirlərinə çevrilir və minlərlə başqa request-in sətirlərinə
          qarışır. <Term>Request id</Term> həmin sətirlərin hər birinin daşıdığı etiketdir ki, məhz bir request-in
          hekayəsini ayırıb çıxara biləsən. Process-in içində onu <Code>AsyncLocalStorage</Code> sənin əvəzinə daşıyır.
          Process-lər arasında isə heç nə daşımır: onu header-ə və ya mesaja köçürürsən, qarşı tərəf də onu geri
          oxumalıdır.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="Sərhəddə">
            request-i ilk görən (load balancer, gateway, ilk servis) id yoxdursa onu yaradır. Ondan sonrakıların hamısı
            onu təkrar istifadə edir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Process-in içində">
            handler-in ətrafında <Code>als.run</Code> və <Code>als.getStore()</Code>-u oxuyan logger. İçəridə başlayan
            hər await və timer id-ni saxlayır.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Keçid boyunca">
            HTTP çağırışı header göndərir (<Code>x-request-id</Code> və ya OpenTelemetry-nin işlətdiyi W3C{' '}
            <Code>traceparent</Code> header-i); queue-dakı job id-ni öz payload-ında daşıyır.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Harada itir">
            async zənciri başqa yerdə başlamış kod: boot-da başlamış worker dövrü, connection pool-un callback
            queue-su, timer ilə flush olunan batch.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Id-ni sərhəddə bir dəfə yarat, etibarlı çağırandan gələni qəbul et və onu response header-ində qaytar ki, istifadəçilər bug report-da ona istinad edə bilsin.',
            'Id-ni özü əlavə edən bir logger ilə log yaz. Id-ni əllə ötürməli olan log çağırışı gec-tez onu unudacaq.',
            'Id-ni hər çıxan çağırışda göndər, hər çağırış yerində yox, bir ortaq HTTP client-də.',
            'Id-ni hər job və mesaja qoy, consumer isə nəsə log etməzdən əvvəl onu bərpa etsin.',
            'Cari request-i heç vaxt modul səviyyəli dəyişəndə saxlama: eyni vaxtda gələn request-lər onu üstələyir (quiz 1).',
            'Servislər arası vaxt ölçmək üçün tracing işlət (OpenTelemetry): eyni ideya, üstəlik vaxtın hara getdiyini yazan span-lar.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Header adları kiçik hərflə gəlir">
            Node gələn header adlarını kiçik hərfə çevirir, ona görə <Code>req.headers['X-Request-Id']</Code> həmişə
            undefined olur və hər servis səssizcə öz id-sini uydurur (quiz 3).
          </Trap>
          <Trap title="Context data-nı yox, çağırışı izləyir">
            Boot-da qeydiyyatdan keçmiş event listener event-i emit edən request-in içində işləyir, çünki{' '}
            <Code>emit</Code> onu elə orada çağırır (quiz 2). Queue worker-i isə yox: job data-dır, context-i isə
            worker-in öz zənciri təyin edir.
          </Trap>
          <Trap title="Client-in id-sinə güvənmək">
            Public internetdən gələn id hər şey ola bilər, log sətirlərini saxtalaşdıran yeni sətir simvolu da. Çağıran
            id-lərini yalnız öz servislərindən qəbul et və ya formatını yoxla.
          </Trap>
          <Trap title="Console nə göstərir">
            İki servis bir Node process-indəki iki lokal <Code>http</Code> server-dir, queue isə worker dövrü olan
            array-dir. Production-da onlar ayrı process-lər və real broker-dir, bu da header-i və payload-ı daha vacib
            edir. <Code>AsyncLocalStorage</Code>-in necə işlədiyi{' '}
            <LessonLink course="node" slug="async-local-storage">
              AsyncLocalStorage
            </LessonLink>{' '}
            dərsindədir; axtarıla bilən formada log yazmaq isə{' '}
            <LessonLink course="debug" slug="structured-logs">
              Structured logs
            </LessonLink>{' '}
            dərsindədir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.mjs"
            question="Bu pull request-i approve edərdinmi? O, request id-ni hər log sətrinə modul səviyyəli dəyişənlə əlavə edir. İki request eyni vaxtda gəlir. Nə log olunur?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. Birinci request database-i gözləyərkən ikinci request current-i üstələyir, ona görə Ana-nın ödənişi Ben-in request-i altında log olunur. Id-ni AsyncLocalStorage ilə hər async zəncir üçün ayrıca saxla."
          />
          <Quiz
            filename="predict.js"
            question="Listener boot-da, heç bir request-dən kənarda qeydiyyatdan keçib. Request event-i emit edir və timer da qurur. Hər log sətri hansı id-ni alır?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Hər ikisi r-9 alır. emit listener-i request-in içində sinxron çağırır, als.run içində yaradılan timer isə öz store-unu saxlayır. Callback-in harada qeydiyyatdan keçməsi yox, haradan çağırılması önəmlidir."
          />
          <Quiz
            filename="predict.mjs"
            question="Çağıran X-Request-Id: r-42 göndərir. Stock servisi nə görür?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="new. Node gələn header adlarını kiçik hərfə çevirir, ona görə axtarış 'x-request-id' ilə olmalıdır. Bu bug heç nəyi sındırmır; sadəcə hər request-in log-larını parçalayır və incident olana qədər heç kim fərqinə varmır."
          />
        </div>
      </Section>
    </Article>
  )
}
