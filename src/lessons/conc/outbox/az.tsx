import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "The outbox pattern". Technical terms (outbox, relay, broker, publish, event, dual write,
 * transaction, commit, rollback, consumer…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Order-i saxla',
    caption:
      'placeOrder(1) order-i insert edir. Ətrafında transaction olmadığı üçün INSERT öz-özünə commit olur: order 1 artıq həmişəlik mövcuddur.',
  },
  {
    title: 'Publish uğursuz olur',
    caption:
      'Sonra o, başqa service-lər xəbər tutsun deyə "order 1"-i publish edir. Broker işləmir və çağırış throw edir. Order commit olunub; onun event-i isə itib.',
  },
  {
    title: 'İki sistem razılaşmır',
    caption:
      'Database-də bir order, broker-də heç nə. Shipping order 1 haqqında heç vaxt eşitməyəcək. Əvvəlcə publish etmək də yaxşı deyil: ondan sonra uğursuz INSERT heç vaxt olmamış order-i elan edir.',
  },
  {
    title: 'Event-i order ilə birlikdə yaz',
    caption:
      'placeOrderOutbox(2) order-i və outbox sətrini bir transaction-da insert edir. İkisi də commit olur ya da heç biri, broker isə ümumiyyətlə iştirak etmir.',
  },
  {
    title: 'Relay cəhd edir',
    caption:
      'Ayrı relay outbox-u oxuyur və hər sətri publish edir. Broker hələ də işləmir, ona görə publish throw edir və sətir sadəcə outbox-da qalır.',
  },
  {
    title: 'Broker qayıdıb',
    caption: 'Relay-in növbəti işi "order 2"-ni publish edir və bu dəfə broker onu qəbul edir.',
  },
  {
    title: 'Relay delete-dən əvvəl ölür',
    caption:
      'Relay publish-dən sonra, amma sətri silməzdən əvvəl çökür. Publish və delete yenə iki sistemdir, ona görə bu boşluq bağlana bilməz; outbox onu sadəcə təhlükəsiz yerə köçürür.',
  },
  {
    title: 'Yenidən publish olundu',
    caption:
      'Növbəti iş sətir 2-ni hələ də orada tapır və onu yenə publish edir, sonra silir. Heç nə itmir, amma event iki dəfə getdi.',
  },
  {
    title: 'Qəsdən at least once',
    caption:
      'Outbox “bəlkə heç vaxt”-ı “ən azı bir dəfə”-yə dəyişir. Bu daha yaxşı sövdələşmədir: consumer-lər at-least-once dərsindəki kimi event id ilə dedupe edir.',
  },
]

export const legend = [
  'yoldakı write və ya publish',
  'outbox-da gözləyən event',
  'commit olunub / broker qəbul edib',
  'uğursuzluq, itmiş event, dublikat',
  'boşdadır',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Sətri saxlamaq və message publish etmək <Term>dual write</Term>-dır: iki sistem, ikisinin ətrafında
          transaction yoxdur. Hansını əvvəl etsən də, aralarındakı uğursuzluq onları razılaşmaz vəziyyətdə qoyur: ya
          heç kəsin xəbər tutmadığı order, ya da mövcud olmayan order haqqında event. <Term>Outbox</Term> ikinci
          write-ı eyni database-də sətrə çevirir ki, ikisini bir transaction əhatə etsin, sonra isə relay onu broker-ə
          daşıyır.
        </p>
        <KeyList>
          <KeyItem swatch="bg-micro" name="Bir transaction">
            biznes sətri və outbox sətri birlikdə commit olur. Hansısa uğursuz olsa, ikisi də rollback olur və heç nə
            elan olunmur.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Relay">
            outbox sətirlərini oxuyur, hər birini publish edir, sonra silir və ya göndərilmiş kimi işarələyir. Broker
            işləməyəndə sətirlər sadəcə gözləyir.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Dublikatlar">
            publish ilə delete arasında ölən relay həmin sətri yenidən publish edir. Outbox exactly once yox, həmişə ən
            azı bir dəfəyə zəmanət verir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Heç vaxt database transaction-ı içində və ya ondan dərhal sonra publish etmə; əvəzinə outbox sətri insert et.',
            'Outbox insert-ini təsvir etdiyi dəyişikliklə eyni transaction-a qoy.',
            'Hər event-ə insert zamanı id ver və onu message ilə göndər.',
            'Hər sətir üçün eyni anda bir relay işlət: tək relay və ya FOR UPDATE SKIP LOCKED.',
            'Consumer-lər event id ilə dedupe edir, çünki relay həmişə iki dəfə publish edə bilər.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Transaction içində publish">
            Təhlükəsiz görünür, çünki uğursuzluq rollback edir, amma broker transaction-ın hissəsi deyil: rollback
            message-i geri ala bilməz. Birinci quiz bunu göstərir.
          </Trap>
          <Trap title="Sıra">
            Sətirləri id sırası ilə publish edən relay event-ləri commit sırasında yalnız eyni anda bir relay
            işləyəndə saxlayır. Paralel relay-lər və ya uğursuz sətrin retry-ı onları qarışdırır; sıra vacib olan
            consumer-lərə version nömrəsi lazımdır.
          </Trap>
          <Trap title="Outbox böyüyür">
            Publish olunmuş sətirləri sil və ya işarələ və batch-larla təmizlə. Nəhəng outbox hər relay sorğusunu
            yavaşladır. Change data capture (write-ahead log-u oxumaq) polling-siz eyni fikirdir.
          </Trap>
          <Trap title="Console nə göstərir">
            Broker simulyasiyadır: <Code>publish()</Code> <Code>down</Code> true olanda throw edir, əks halda{' '}
            <Code>sent</Code>-ə əlavə edir. Relay-in crash-ı delete-dən əvvəl return etməklə simulyasiya olunur.
            Cədvəllər real PostgreSQL 18-dir; PostgreSQL kursunun{' '}
            <LessonLink course="pg" slug="transactions">transactions</LessonLink> dərsinə bax. Consumer tərəfi üçün{' '}
            <LessonLink course="conc" slug="at-least-once">at-least-once delivery</LessonLink> dərsinə bax.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bu placeOrder()-u təsdiqləyərdinmi? O, transaction içində publish edir və ikinci insert uğursuz olur."
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. Rollback order-i silir, amma broker event-i artıq qəbul edib: başqa service-lər indi heç vaxt olmamış order haqqında eşidir. Publish etmək əvəzinə outbox sətri insert et."
          />
          <Quiz
            filename="predict.js"
            question="İkinci order-in outbox insert-i NOT NULL-u pozur. Neçə sətir qalır?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Outbox insert-i uğursuz olur, ona görə bütün transaction rollback olur, order 2 də daxil. Order 1 və onun event-i birlikdə commit olub. İki cədvəl heç vaxt razılaşmaz ola bilməz."
          />
          <Quiz
            filename="predict.js"
            question="Eyni outbox üzərində iki relay eyni anda işləyir. Nə publish olunur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Hər iki relay hansısa birini silməzdən əvvəl hər iki sətri oxuyur, ona görə hər biri hər şeyi publish edir. Sətirləri transaction içində SELECT … FOR UPDATE SKIP LOCKED ilə tut və ya tək relay işlət, yenə də consumer-lərin dedupe etməsinə imkan ver."
          />
        </div>
      </Section>
    </Article>
  )
}
