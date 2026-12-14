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
 * Azerbaijani copy for "Backfills". Technical terms (backfill, batch, lock, transaction, commit, row, update, job,
 * idempotent, offset, replica…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'İyirmi min sətir',
    caption:
      'Deploy cents column-u əlavə etdi və hər köhnə order-də o, amount-dan doldurulmalıdır. Table-da 20,000 sətir var. Production-da milyonlar olardı və bu, buradakı hər şeyi pisləşdirir.',
  },
  {
    title: 'Bir böyük update',
    caption:
      'Ağla gələn backfill bütün table üzrə bir UPDATE-dir. Bu, bir transaction-dır və bitənə qədər dəyişdiyi hər sətirdə row lock saxlayır: 20,000-in hamısında.',
  },
  {
    title: 'Müştəri ödəyir',
    caption:
      'Canlı tətbiq order 7-ni update edir. O sətir lock-dadır, ona görə tətbiq gözləyir. pg_blocking_pids() onu backfill-in blokladığını göstərir. Köhnə order-ə toxunan hər request indi job-un arxasında növbəyə durur.',
  },
  {
    title: 'Onu yalnız commit buraxır',
    caption:
      'Backfill commit olanda tətbiqin update-i nəhayət işləyir. Burada bu, bir an çəkdi. Milyonlarla sətirdə dəqiqələr çəkir: request-lər timeout olur, connection-lar yığılır, replica-lar geri qalır.',
  },
  {
    title: 'id aralığına görə batch-lər',
    caption:
      'Batch-lərlə yenidən başla. Hər UPDATE 5000 id-ni əhatə edir və öz-özünə commit olur. O, yalnız öz sətirlərini lock edir, həm də yalnız commit olana qədər.',
  },
  {
    title: 'Uzun yox, qısa gözləmələr',
    caption:
      'İkinci batch növbəti 5000-i doldurur. İndi işləyən batch-dəki sətrə dəyən request yalnız həmin batch-i gözləyir, job isə tətbiq çatsın deyə batch-lər arasında dayana bilər.',
  },
  {
    title: 'Job yarıda ölür',
    caption:
      'Deploy worker-i restart edir, ya da job timeout-a düşür. Table-ın yarısı doludur, yarısı yox. Sonra nə olacağı batch-in necə yazıldığından asılıdır.',
  },
  {
    title: 'Yenidən işlət: zərər yoxdur',
    caption:
      'Hər batch WHERE cents IS NULL deyir, ona görə artıq dolu sətirlər heç nəyə uyğun gəlmir. Əvvəldən yenidən işlətmək ilk iki batch-də 0 sətir dəyişir. Batch idempotent-dir.',
  },
  {
    title: 'Və bitir',
    caption:
      'Son iki batch qalanı doldurur. Real job həm də bitirdiyi son id-ni saxlayıb oradan başlayardı ki, rerun işi sadəcə zərərsiz təkrarlamasın, onu ötürsün.',
  },
  {
    title: 'Kiçik, davam etdirilə bilən, idempotent',
    caption:
      'Təhlükəsiz backfill çoxlu kiçik transaction-dır: hər biri index-li aralıqla tapılır və iki dəfə işləməsi təhlükəsizdir. Getdikcə sayları çap et: bitdiyini onlardan bilirsən.',
  },
]

export const legend = [
  'indi işləyir / lock-lanmış sətirlər',
  'boşda olan session',
  'doldurulub, bitib',
  'lock gözləyir / çöküb',
  'hələ doldurulmayıb',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Backfill canlı tətbiqin də istifadə etdiyi sətirlərə yazıdır. UPDATE dəyişdiyi hər sətri lock edir və o
          lock-ları <Term>transaction-ı bitənə qədər</Term> saxlayır, ona görə bütün table üzrə bir statement köhnə sətrə
          toxunan hər request-i bütün job-u gözləməyə məcbur edir. Düzəliş daha sürətli statement deyil. İşi kiçik
          transaction-lara böl və hər birini təkrarlamağa təhlükəsiz et, çünki uzun job yarımçıq kəsiləcək.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="Key aralığına görə batch">
            primary key üzrə <Code>WHERE id BETWEEN a AND b</Code> hər batch-i index ilə tapır və sətirlər dəyişəndə
            sürüşmür. Batch başına bir neçə min sətir adi başlanğıcdır.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Idempotent">
            hər batch yalnız hələ ehtiyacı olan sətirlərə toxunur (<Code>WHERE cents IS NULL</Code>) və dəyəri dəyişdiyi
            column-dan yox, mənbədən hesablayır.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Davam etdirilə bilən">
            bitən son id-ni saxla (table, fayl, job-un state-i) və crash-dən sonra oradan başla.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Gözləmə">
            bir böyük UPDATE ilə onun toxunduğu sətrə hər yazı onu gözləyir, table lock istəyən sonrakı migration da.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Böyük table-ı heç vaxt bir statement ilə backfill etmə. Hər batch-i commit et ki, lock-lar bir batch qədər sürsün.',
            'OFFSET ilə backfill-in özünün dəyişdiyi filter üzrə yox, primary key aralığı ilə (id BETWEEN) səhifələ.',
            'Hər batch-i idempotent et: dəyəri hələ olmayan sətirlərə filter qoy və onu mənbə column-dan hesabla.',
            'Progress-i saxla və oradan davam et. Hər batch üçün sayı, sonda isə hələ çatışmayanların sayını çap et.',
            'Throttle et: batch-lər arasında dayan və replica lag-ə bax ki, job canlı traffic-i ötməsin.',
            'Backfill-ləri deploy-un gözlədiyi migration-ın içində yox, ayrıca job kimi işlət.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="OFFSET sətirləri ötürür">
            <Code>WHERE cents IS NULL … OFFSET n</Code> ilə səhifələmək pəncərəni sürüşdürür, dolu sətirlər isə çoxluqdan
            çıxır, ona görə hər ikinci səhifə ötürülür (quiz 1). Dövr bitir və sətirlərin yarısı toxunulmamış halda uğur
            bildirir.
          </Trap>
          <Trap title="Yerində çevirmək">
            <Code>SET amount = amount * 100</Code> yenidən işlətmək üçün təhlükəsiz deyil: artıq çevrilmiş sətirlər yenidən
            çevrilir (quiz 2). Yeni column-a yaz və ya hansı sətirlərin hazır olduğunu qeyd et.
          </Trap>
          <Trap title="Dövr bitəndə iş bitmir">
            Hələ işləyən köhnə kod backfill-in artıq keçdiyi sətirləri yaza bilər. Job-dan sonra və kod ona güvənməzdən
            əvvəl dəyəri olmayan sətirləri yenidən say. Əvvəlki dərs,{' '}
            <LessonLink course="ship" slug="deploy-order">
              Migrations and deploy order
            </LessonLink>
            , bunun səbəbini göstərir.
          </Trap>
          <Trap title="Console nə göstərir">
            Database 20,000 sətirli real PostgreSQL 18-dir; real table-lar böyükdür, ona görə gözləmələr fərqli yox, daha
            uzun olur. Böyük update tətbiqin gözləməsi görünsün deyə BEGIN içində işləyir; tək statement da işlədiyi
            müddətdə eyni lock-ları saxlayır. Crash iki batch-dən sonra dayanmaqla simulyasiya olunur. Həmçinin{' '}
            <LessonLink course="pg" slug="safe-migrations">
              Safe migrations
            </LessonLink>{' '}
            dərsinə bax.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bu backfill-i approve edərdinmi? O, hələ null olan sətirləri 5000-5000 səhifələyir. Sonda neçə sətir null qalır?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. Səhifə 0 5000 sətri dolduranda onlar filter-dən çıxır, ona görə OFFSET 5000 növbəti 5000 doldurulmamış sətri ötürür və s. Table-ın yarısına heç toxunulmur. Bunun əvəzinə id aralığı ilə səhifələ."
          />
          <Quiz
            filename="predict.js"
            question="Bu backfill amount-ları yerində çevirir və iki batch-dən sonra çökür. O, əvvəldən yenidən başladılır. Order 1 və order 15000-in amount-ları nədir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Order 1 iki dəfə çevrildi: 5 əvvəl 500, sonra 50000 oldu. Batch idempotent deyil, ona görə rerun data-nı korlayır. WHERE new IS NULL ilə yeni column-a yaz, ya da progress-i saxlayıb oradan davam et."
          />
          <Quiz
            filename="predict.js"
            question="Bir batch (id 1-dən 5000-ə) öz transaction-ında açıqdır. Tətbiq əvvəl order 15000-i, sonra order 7-ni update edir. Hansı update gözləyir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Row lock-lar sətir başınadır: order 15000 batch-dən kənardadır və dərhal keçir, order 7 batch-in commit olmasını gözləyir. Kiçik batch-lər az lock-lanmış sətir və qısa saxlama deməkdir."
          />
        </div>
      </Section>
    </Article>
  )
}
