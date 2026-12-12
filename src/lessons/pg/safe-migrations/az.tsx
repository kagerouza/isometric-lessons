import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Safe migrations". Technical terms (migration, lock, lock queue, mode, session, transaction,
 * index, constraint, ALTER TABLE, lock_timeout…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Üç connection, bir cədvəl',
    caption:
      'users cədvəlində bir sütun və bir row var. old, mig və app üç connection-dır: report, migration və tətbiq. Dördüncüsü, watch, yalnız müşahidə edir.',
  },
  {
    title: 'Açıq qalmış transaction',
    caption:
      'old başlayır və cədvəli oxuyur. Hər SELECT cədvəldə ACCESS SHARE lock götürür və onu transaction bitənə qədər saxlayır. old sonra idle in transaction oturur, yavaş report və ya dayandırılmış debugger kimi.',
  },
  {
    title: 'ALTER TABLE gözləməlidir',
    caption:
      'Sütun əlavə etmək ACCESS EXCLUSIVE lock tələb edir, bu da hər digər lock ilə, hətta oxuyanınki ilə də, toqquşur. mig old-un arxasında növbəyə durur. Nullable sütun əlavə etmək lock alınan kimi ani olur.',
  },
  {
    title: 'İndi adi oxumalar da gözləyir',
    caption:
      'app adi SELECT işlədir. Onun lock-u old-unku ilə toqquşmur, amma qabaqda gözləyən mig-in request-i ilə toqquşur, Postgres isə növbəyə sıra ilə xidmət edir. app bloklanır.',
  },
  {
    title: 'pg_locks növbəni göstərir',
    caption:
      'watch pg_locks-u oxuyur: old öz lock-unu saxlayır, mig və app gözləyir. users-a toxunan hər query indi migration-ın arxasına yığılır və heç nə yavaş olmasa da, tətbiq çökmüş görünür.',
  },
  {
    title: 'old commit edir, mig işləyir',
    caption:
      'old öz transaction-ını bitirəndə lock-u buraxılır. mig exclusive lock alır, sütunu millisaniyələrdə əlavə edir və commit edir.',
  },
  {
    title: 'Sonra növbə boşalır',
    caption:
      'app lock-unu ən sonda alır və cədvəli dəyişiklikdən sonra oxuyur: yeni age sütununu görür. O, ALTER-in tələb etdiyi millisaniyələri yox, old açıq qaldığı bütün vaxtı gözlədi.',
  },
  {
    title: 'Eyni quruluş, ikinci cəhd',
    caption: 'old transaction açır və yenidən oxuyur, ona görə commit edənə qədər ACCESS SHARE saxlayır.',
  },
  {
    title: 'Migration-a vaxt limiti ver',
    caption:
      'ALTER-dən əvvəl mig lock_timeout-u 200 ms edir: lock-u o qədər tez ala bilməsə, növbəni tutmaq əvəzinə imtina edir.',
  },
  {
    title: 'ALTER imtina edir',
    caption:
      'mig növbəyə durur, 200 ms gözləyir və "canceling statement due to lock timeout" ilə uğursuz olur. O, növbəni tərk edir. Cədvəl dəyişməyib; migration aləti onu sonra yenidən cəhd edə bilər.',
  },
  {
    title: 'Oxumalar heç vaxt ilişmir',
    caption:
      'app dərhal oxuyur: qabağında exclusive heç nə gözləmir. Migration növbədə olarkən istifadəçilər ən çoxu 200 ms-lik bir ləngimə gördü.',
  },
  {
    title: 'Migration-lar üçün qayda',
    caption:
      'Hər migration qısa lock_timeout qoyur və retry edir. Uzun iş zəif lock götürən formalarda olmalıdır: CREATE INDEX CONCURRENTLY və NOT VALID ilə əlavə edilib sonra validate olunan constraint-lər.',
  },
]

export const legend = [
  'saxlanan exclusive lock (EXCL)',
  'transaction-dakı session, cədvəlin sütunları',
  'saxlanan shared lock (SHARE), bitdi',
  'lock queue-da gözləyir, vaxtı bitdi',
  'boşdadır',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Hər statement toxunduğu cədvəlləri kilidləyir və hər lock-un <Term>mode</Term>-u var. SELECT ACCESS SHARE
          götürür, bu yalnız ALTER TABLE formalarının çoxunun tələb etdiyi ACCESS EXCLUSIVE ilə toqquşur. Gözləməli olan
          lock request-i <Term>queue</Term>-ya qoşulur, qabaqda gözləyən hər hansı şeylə toqquşan sonrakı request-lər
          isə onun arxasına durur. Beləliklə, millisaniyələr çəkən migration hansısa köhnə transaction onu gözlətdikcə
          cədvəlin bütün oxumalarını dondura bilər.
        </p>
        <KeyList>
          <KeyItem swatch="bg-micro" name="ACCESS SHARE (SELECT)">
            ACCESS EXCLUSIVE-dən başqa hər şeylə uyğundur. SELECT bitənə qədər yox, transaction bitənə qədər saxlanılır:
            idle-in-transaction session onu saxlayır.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="ACCESS EXCLUSIVE (ALTER TABLE-ın çoxu, DROP)">
            hər şeylə toqquşur. Saxlamaq tezdir, gözləmək təhlükəlidir, çünki onun arxasındakı hər query də gözləyir.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Daha zəif formalar">
            CREATE INDEX SHARE götürür (bütün build boyu yazıları bloklayır); CREATE INDEX CONCURRENTLY və VALIDATE
            CONSTRAINT SHARE UPDATE EXCLUSIVE götürür, bu da oxuma və yazılara davam etməyə imkan verir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Hər migration-a set lock_timeout ilə başla (ən çoxu bir neçə saniyə) və vaxtı bitəndə retry et.',
            'Index-ləri transaction-dan kənarda create index concurrently ilə qur və sonra index-in valid olduğunu yoxla.',
            'Constraint-ləri yalnız yeni row-ları yoxlayan not valid ilə əlavə et, sonra ayrıca addımda validate constraint et.',
            'idle in transaction session-lara diqqət et (pg_stat_activity.state); idle_in_transaction_session_timeout qoy ki, lock-ları əbədi saxlaya bilməsinlər.',
            'Postgres-in dərhal etdiyi dəyişiklikləri üstün tut: nullable sütun və ya sabit default-lu sütun əlavə etmək heç nəyi yenidən yazmır.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Tez olmaq təhlükəsiz olmaq demək deyil">
            Nümunədəki ALTER-ə lock bir anlıq lazımdır. Çöküş həmin lock-u gözləməkdən yaranır və arxasında durduğu ən
            köhnə transaction qədər davam edir.
          </Trap>
          <Trap title="CONCURRENTLY invalid index qoya bilər">
            Concurrent build uğursuz olsa, məsələn unique index-də dublikat üzündən, index invalid işarəsi ilə qalır. Onu
            drop et və yenidən qur.
          </Trap>
          <Trap title="Bəzi dəyişikliklər cədvəli yenidən yazır">
            Sütunun tipini dəyişmək və ya <Code>random()</Code> kimi volatile default-lu sütun əlavə etmək ACCESS EXCLUSIVE saxlayaraq
            hər row-u yenidən yazır. Bunları addımlarla et: yeni sütun, batch-lərlə backfill, keçid.
          </Trap>
          <Trap title="Console nə göstərir">
            PostgreSQL 18-də dörd connection. watch hər bloklanmış session wait_event_type Lock göstərənə qədər
            pg_stat_activity-ni yoxlayır, sonra pg_locks-u oxuyur, ona görə çap olunan növbə server-in saxladığıdır.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.sql"
            question="Hər statement transaction bitənə qədər hansı cədvəl lock-unu saxlayır?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Adi CREATE INDEX SHARE saxlayır, bu da bütün build boyu insert, update və delete-ləri bloklayır. VALIDATE CONSTRAINT SHARE UPDATE EXCLUSIVE saxlayır, oxuma və yazılar davam edir. Sütun əlavə etmək qısa da olsa ACCESS EXCLUSIVE götürür."
          />
          <Quiz
            filename="predict.sql"
            question="Pis row-ları olan cədvəldə bu migration-ı təsdiqləyərdinmi? Hər addımda nə baş verir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Bəli, dəyişikliyin birinci yarısı kimi. NOT VALID köhnə row-ları skan etmədən constraint-i dərhal əlavə edir və bundan sonra yeni row-lar yoxlanılır: -5 rədd edilir. -2 row-u qaldıqca VALIDATE uğursuz olur, ona görə migration ikinci addımdan əvvəl köhnə datanı düzəltməlidir."
          />
          <Quiz
            filename="predict.sql"
            question="Concurrent index build bir dəfə BEGIN içində, bir dəfə kənarda işləyir. Nə çap olunur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="CREATE INDEX CONCURRENTLY mərhələləri arasında digər transaction-ları gözləyir, ona görə transaction blokunda işləyə bilməz. Hər migration-ı transaction-a bükən migration alətlərinə bu statement üçün onu söndürən seçim lazımdır."
          />
        </div>
      </Section>
    </Article>
  )
}
