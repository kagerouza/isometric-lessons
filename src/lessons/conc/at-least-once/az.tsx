import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "At-least-once delivery". Technical terms (broker, consumer, message, ack, handler,
 * transaction, unique constraint, crash, redelivery…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Bir message, +50',
    caption:
      'Broker bir message saxlayır: m1 hesabına 50 əlavə et. Balans 0-dan başlayır. Broker hər message-i ən azı bir dəfə çatdırmağı vəd edir və consumer ack edənə qədər onu saxlayır.',
  },
  {
    title: 'Çatdırılma 1',
    caption: 'Broker m1-i consumer-ə verir, o da plain handler-i işə salır.',
  },
  {
    title: 'Effekt baş verir',
    caption: 'Handler 50 əlavə edir. UPDATE öz-özünə commit olur: balans indi 50-dir, bu düzgündür.',
  },
  {
    title: 'Ack-dan əvvəl crash',
    caption:
      'Consumer ack edə bilməmiş ölür: deploy, out-of-memory kill, broker ilə itmiş bağlantı. Broker cavab eşitmədi, ona görə m1 hələ gözləyir.',
  },
  {
    title: 'Çatdırılma 2',
    caption:
      'Broker vəd etdiyini edir və m1-i yenidən çatdırır. Consumer tərəfdən bu təzə message-dir; heç nə onun əvvəl işləndiyini demir.',
  },
  {
    title: 'İki dəfə sayıldı',
    caption:
      'Handler yenə 50 əlavə edir və ack edir. 50-lik bir message üçün balans 100-dür. At-least-once delivery üstəgəl plain handler at-least-once effekt deməkdir.',
  },
  {
    title: 'İşlədiyini yadda saxla',
    caption:
      'Eyni crash, bu dəfə once handler ilə. O, transaction açır və m1-i id-si unique olan processed-ə insert edir. Insert alınır, ona görə 50 əlavə edir və ikisini birlikdə commit edir.',
  },
  {
    title: 'Yenə crash',
    caption:
      'Consumer yenə ack-dan əvvəl çökür və broker yenidən çatdıracaq. Bu dəfə database m1-i artıq tanıyır, çünki id kreditlə birlikdə commit olub.',
  },
  {
    title: 'Dublikat ötürülür',
    caption:
      'Çatdırılma 2-də processed-ə insert unique id-yə dəyir: ON CONFLICT DO NOTHING, rowCount 0. Handler krediti ötürür və commit edir. Balans 50 qalır.',
  },
  {
    title: 'İki dəfə çatdırıldı, bir dəfə tətbiq olundu',
    caption:
      'Ack nəhayət çatır. Broker yenə iki dəfə çatdırdı; consumer ikincini zərərsiz etdi. Id effektlə birlikdə commit olmalıdır: ayrı addımda olsa, aradakı crash boşluğu yenidən açır.',
  },
]

export const legend = [
  'yoldakı çatdırılma və ya statement',
  'ack-ını gözləyən message',
  'bir dəfə tətbiq olunub / ack olunub / qeyd olunub',
  'crash, redelivery, ikiqat effekt',
  'boşdadır',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Broker message-i consumer ack edənə qədər saxlayır. Consumer işi görüb ack-dan əvvəl ölsə, broker işin
          baş verdiyini bilə bilmir, ona görə yenidən çatdırır. Bu, <Term>at-least-once delivery</Term>-dir: heç bir
          message itmir, bəziləri isə iki dəfə gəlir. “Exactly once” broker-in verə biləcəyi şey deyil; onu consumer
          ikinci çatdırılmanı heç nə etməyən edərək qurur.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Ack olunmayıb">
            broker message-i hələ saxlayır. Crash, timeout və ya itmiş bağlantı ona eyni görünür: yenidən çatdır,
            bəlkə də başqa consumer-ə.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Redelivery">
            eyni message, eyni id, birinci dəfəni xatırlamayan handler-ə gəlir. Plain handler onu yenidən tətbiq edir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Dedupe">
            message id-ni effektlə eyni transaction-da, unique constraint altında qeyd et. Ya ikisi də commit olub və
            retry ötürür, ya da heç biri və retry işi ilk dəfə görür.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Hər message-in iki dəfə, bəzən isə sırasız gələ biləcəyini fərz et.',
            'Yalnız effekt commit olandan sonra ack et; əvvəlcə ack etmək crash-ı itmiş message-ə çevirir.',
            'Hər message-ə producer-in qoyduğu sabit id ver, çatdırılmada uydurulanı yox.',
            'Id-ni qeyd et və effekti bir transaction-da tətbiq et, id unique olsun.',
            'Dedupe vəziyyətini yaddaşda yox, database-də saxla: redelivery-lər məhz restart-dan sonra gəlir.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Database-dən kənar effektlər">
            Effekt email və ya başqa service-ə çağırışdırsa, transaction onu əhatə edə bilməz. Bunun əvəzinə message
            id-ni həmin service-in <LessonLink course="conc" slug="idempotency-keys">idempotency key</LessonLink>-i
            kimi ötür.
          </Trap>
          <Trap title="Queue kimi Postgres cədvəli">
            <Code>SELECT … FOR UPDATE SKIP LOCKED</Code> bir neçə worker-ə hər birinin ayrı sətir tutmasına imkan
            verir. Ölən worker rollback edir, sətir açılır və başqa worker onu tutur: yenə at-least-once, ona görə
            eyni qaydalar keçərlidir.
          </Trap>
          <Trap title="Təbiətən idempotent effektlər">
            “Status-u shipped et” iki dəfə təhlükəsiz işləyə bilər; “50 əlavə et” yox. Dəyəri dəyişən effektlər yerinə
            dəyəri təyin edənlərə üstünlük ver, onda daha az dedupe mexanizmi lazım olacaq.
          </Trap>
          <Trap title="Console nə göstərir">
            Broker simulyasiyadır: <Code>consume()</Code> çatdırılma ack olunana qədər eyni message-i verməyə davam
            edir və birinci çatdırılma həmişə ack-dan əvvəl “çökür”. Balans və processed cədvəli real PostgreSQL
            18-dir. Transaction-lar PostgreSQL kursunun{' '}
            <LessonLink course="pg" slug="transactions">transactions</LessonLink> dərsində izah olunur.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bu dedupe-u təsdiqləyərdinmi? Birinci cəhd update-dən sonra çökür. Balans nədir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. Hər statement öz-özünə commit olur, ona görə kredit saxlanılır, id isə yox. Redelivery heç bir id tapmır və yenə kredit edir. Yoxlama, effekt və id bir transaction olmalıdır."
          />
          <Quiz
            filename="predict.js"
            question="İki worker SKIP LOCKED ilə job tutur, sonra worker a ölür. Nə çap olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="b a-nın lock etdiyi sətri ötürür və job 2-ni götürür. a rollback edəndə job 1 açılır və yenidən tutulur. Queue at-least-once-dır: job 1-i növbəti işlədən onun heç vaxt işləmədiyinə güvənməməlidir."
          />
          <Quiz
            filename="predict.js"
            question="Consumer id-ləri Set-də saxlayır və ack-dan əvvəl restart olur. m1 neçə dəfə tətbiq olunur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Yaddaşdakı Set eyni process-də redelivery-ni dayandırır, amma restart onu boşaldır, ack-dan əvvəl restart isə məhz redelivery-yə səbəb olan haldır. Dedupe vəziyyəti davamlı storage-da olmalıdır."
          />
        </div>
      </Section>
    </Article>
  )
}
