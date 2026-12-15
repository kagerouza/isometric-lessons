import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Events vs queues". Technical terms (event, listener, queue, job, worker, crash, deploy,
 * at-least-once, idempotency key, outbox…) and code stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Bir proses, bir table',
    caption:
      'boot() tətbiqi qurur: Orders və Bus bu prosesin yaddaşında yaşayan singleton-lardır. jobs table-ı isə PostgreSQL-də, prosesdən kənarda yaşayır.',
  },
  {
    title: 'Event emit et',
    caption:
      'place() mail üçün event emit edir. O bus-da, yaddaşda, loop-un sonrakı turunda listener-in onu götürməsini gözləyir. Hələ heç nə göndərilməyib.',
  },
  {
    title: 'Job-u queue-ya qoy',
    caption: 'Sonra job sətri insert edir. Insert commit olunan kimi job disk-dədir: artıq bu prosesin sağ qalmasından asılı deyil.',
  },
  {
    title: 'İkisi də gözləyir',
    caption: 'Yaddaşda bir event, table-da bir job. İkisi də eyni şeyi deyir: ana-ya mail göndər. Yalnız harada gözlədikləri ilə fərqlənirlər.',
  },
  {
    title: 'Proses ölür',
    caption:
      'Deploy, out-of-memory kill və ya crash prosesi listener işləməzdən əvvəl bitirir. Yaddaşındakı hər şey, event də daxil, onunla gedir.',
  },
  {
    title: 'Event getdi, job yox',
    caption:
      'Yeni proses boş bus ilə başlayır: events: 0. Error yoxdur, log sətri yoxdur, ana ondan heç vaxt mail almır. Job isə hələ table-dadır: jobs: 1.',
  },
  {
    title: 'Worker job-u götürür',
    caption: 'Worker ən köhnə job-u oxuyur və mail-i göndərir. Job worker bitdiyini deyənə qədər table-da qalır.',
  },
  {
    title: 'Bunu deməzdən əvvəl crash olur',
    caption:
      'Worker göndərdikdən sonra, amma job-u silməzdən əvvəl ölür. Queue-nun tərəfindən job heç vaxt bitməyib, ona görə qalır: queue-nu crash-ə davamlı edən də budur.',
  },
  {
    title: 'Job yenidən işləyir',
    caption:
      'Restart olunmuş worker eyni job-u tapır, eyni mail-i yenə göndərir, sonra job-u silir. ana iki mail alır. Bu at-least-once delivery-dir: heç vaxt itmir, bəzən iki dəfə.',
  },
  {
    title: 'Nəyi itirə biləcəyini seç',
    caption:
      'Heç yerdə heç nə gözləmir. Event bir dəfə itdi; job iki dəfə işlədi. İtirə biləcəyin iş üçün event-lər, itirə bilməyəcəyin iş üçün queue-lar işlət və queue-dakı işi təkrara davamlı et.',
  },
]

export const legend = ['indi işləyir', 'gözləyir, yaddaşda və ya table-da', 'saxlanıb, bitib', 'itib, təkrarlanıb, crash olub', 'boş, getdi']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>Event</Term> (<Code>@nestjs/event-emitter</Code>, Node-un{' '}
          <LessonLink course="node" slug="event-emitter">EventEmitter</LessonLink>-i) çağıranla çağırılanı ayıran function
          çağırışıdır. O eyni prosesdə işləyir və bitməmiş işi yalnız həmin prosesin yaddaşında yaşayır. Queue-dakı{' '}
          <Term>job</Term> (table, BullMQ ilə Redis, SQS, RabbitMQ) worker bitdiyini deyənə qədər prosesdən kənarda
          saxlanan record-dur. Bir sual ver: proses indi ölsə, bu iş itə bilərmi? Yox, deyirsənsə, ona queue lazımdır, crash-ə
          davamlı queue isə bəzən eyni job-u iki dəfə işlədəcək.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="Event-lər proseslə ölür">
            async listener, və ya işi hələ await edən listener, crash və ya deploy-dan sonra yox olur. Error log olunmur,
            çünki onu log edəcək heç nə qalmayıb.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Job-lar kənarda gözləyir">
            commit olunmuş job sətri restart-lardan sağ çıxır. Worker onu oxuyur, işi görür və yalnız sonra silir və ya
            done kimi işarələyir.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="At-least-once">
            worker iş ilə “done” arasında ölsə, job yenidən işləyir. Job itirməyən hər queue-da bu pəncərə var.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Job-ları təkrarlana bilən et">
            hər iş üçün açar yaz (job id, idempotency key) və artıq yazılmış işi atla, beləcə ikinci run heç nəyi
            dəyişmir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Event-ləri itirə biləcəyin və ya ucuz təkrarlaya biləcəyin iş üçün işlət: cache invalidation, metrikalar, log sətri, websocket push.',
            'Queue-nu kiminsə olmadığını görəcəyi iş üçün işlət: mail, payment, webhook, başqa sistemin arxalandığı hər şey.',
            'Job-u aid olduğu dəyişikliklə eyni transaction-da queue-ya qoy (outbox pattern), beləcə heç vaxt job-suz order və ya order-siz job olmur.',
            'Əvvəl işi bitir, sonra acknowledge et. Əvvəlcə acknowledge etmək at-least-once-ı at-most-once-a çevirir: crash-lər onda job-ları təkrarlamaq əvəzinə itirir.',
            'Hər job-u iki dəfə işləməyə davamlı et: job başına unique açar və ya qəbul edən API-nin nəzərə aldığı idempotency key.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Emit adi çağırışdır">
            <Code>EventEmitter.emit</Code> listener-ləri bir-birinin ardınca, sinxron, çağıranın stack-ində işlədir. Throw
            edən listener qalanlarını dayandırır və emit edən koda throw edir. Async listener-lər orada throw etmir, amma
            onların rejection-larını itirmək asandır.
          </Trap>
          <Trap title="Commit-dən sonra yox, onun içində queue-ya qoy">
            Order-i insert edib commit etmək, sonra Redis-ə push etmək boşluq qoyur: ikisinin arasındakı crash job-u itirir.
            Concurrency kursunun <LessonLink course="conc" slug="outbox">outbox</LessonLink> və{' '}
            <LessonLink course="conc" slug="at-least-once">at-least-once</LessonLink> dərsləri onu necə bağlamağı göstərir.
          </Trap>
          <Trap title="Retry-lər side effect-ləri çoxaldır">
            BullMQ və broker-lərin çoxu fail olan job-ları avtomatik retry edir.{' '}
            <LessonLink course="conc" slug="idempotency-keys">Idempotency key</LessonLink> olmadan kartdan pul çıxdıqdan
            sonra timeout olan job retry-da onu yenə çıxarır.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə real NestJS 12 ilə təzə PostgreSQL 18 database-inə qarşı işləyir. Simulyasiya olunan:{' '}
            <Code>@nestjs/event-emitter</Code> burada quraşdırılmayıb, ona görə Bus bir sətirlik in-memory əvəzedicidir;
            crash <Code>app.close()</Code> və ardınca təzə app-dir (yaddaş getdi, database qaldı); worker function-dır,
            mail göndərmək isə console sətridir. Quiz-lər Nest import-larını və <Code>opts</Code>-u buraxır.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.ts"
            question="Bu worker-i approve edərdinmi? O bir dəfə crash olur, sonra restart olunur. Neçə mail getdi və neçə job qaldı?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. Əvvəlcə silmək o deməkdir ki, silmədən sonrakı crash job-u itirir: mail yoxdur, retry ediləcək heç nə qalmayıb. Bu at-most-once-dır. Əvvəl göndər, sonra sil və göndərməni təkrara davamlı et."
          />
          <Quiz
            filename="predict.ts"
            question="Bir event-də iki listener və birincisi throw edir. Nə çap olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="emit listener-ləri sinxron, sırayla çağırır. Birincisi throw edir, ona görə ikincisi heç vaxt işləmir və error order artıq saxlandıqdan sonra place()-dən çıxır."
          />
          <Quiz
            filename="predict.ts"
            question="Queue job 7-ni iki dəfə çatdırır. Neçə mail göndərilir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="job_id üzrə primary key job 7 üçün yalnız birinci insert-ə icazə verir; təkrar heç nə insert etmir və atlayır. Production-da açarı işlə eyni transaction-da yaz və ya provider-ə idempotency key kimi ötür ki, ikisinin arasındakı crash mail-i itirə bilməsin."
          />
        </div>
      </Section>
    </Article>
  )
}
