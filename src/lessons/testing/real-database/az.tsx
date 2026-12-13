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
 * Azerbaijani copy for "Test against a real database". Technical terms (database, query, transaction, rollback,
 * row, column, constraint, migration, repository…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Insert et, ya da mövcud tag-ı tap',
    caption:
      'tagId() tag insert edir və onun id-sini qaytarır. Tag artıq varsa, ON CONFLICT DO NOTHING heç nə insert etmir, RETURNING row qaytarmır və rows[0] undefined olur.',
  },
  {
    title: 'Mock query funksiyası',
    caption:
      'Birinci test hansı SQL verilsə də id 1 qaytaran query() qoyur. Typo, olmayan table və ya conflict üçün də id 1 qaytarardı.',
  },
  {
    title: 'Yaşıl',
    caption:
      'Hər iki çağırış mock-dan id 1 alır, ona görə uyğun gəlir. İkinci çağırışı sındıran conflict baş verə bilməz: nə table var, nə unique index.',
  },
  {
    title: 'Real table',
    caption:
      'İkinci suite real PostgreSQL database-ə bir dəfə qoşulur və tags-ı production-dakı kimi unique name ilə yaradır.',
  },
  {
    title: 'Hər test-ə bir transaction',
    caption:
      'beforeEach transaction açır, afterEach onu rollback edir. Əvvəlki test nə yazırsa yazsın, hər test table-ı before()-un qoyduğu kimi görür.',
  },
  {
    title: 'Birinci insert',
    caption: 'tagId(db, js) tag-ı insert edir. RETURNING onun yeni id-sini qaytarır və a onu saxlayır.',
  },
  {
    title: 'İkinci insert heç nə qaytarmır',
    caption:
      'Unique index ikinci js-i rədd edir, ON CONFLICT onu ötürür və RETURNING-də row yoxdur. rows[0].id TypeError atır: bug ona səbəb olan database-də tapıldı.',
  },
  {
    title: 'Rollback olundu, boş başlayır',
    caption:
      'Fail olan test-in row-ları rollback olundu. Növbəti test 0 row tapır, ona görə test-lər istənilən ardıcıllıqla işləyə bilir və data paylaşmır. Bu pass qazanılıb.',
  },
  {
    title: 'Yalnız real database-in yoxladıqları',
    caption:
      'SQL syntax-ı, column adları, constraint-lər, NULL qaydaları, tiplər (count string kimi gəlir) və RETURNING-in əslində nə qaytardığı. Repository test-lərini real database-ə qarşı işlət.',
  },
]

export const legend = [
  'real database, indi işləyir',
  'double / test-in gövdəsi',
  'həqiqəti deyən yoxlama',
  'bug / kodun qazanmadığı pass',
  'heç yoxlanmayıb / hələ işləməyib',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Repository kodu əsasən SQL-dir, SQL-i isə JavaScript yox, database yoxlayır. Mock olunmuş <Code>query()</Code>{' '}
          istənilən string-i qəbul edir, ona görə onunla yazılmış test yalnız query ətrafındakı bir neçə JavaScript
          sətrini yoxlayır. Syntax, column adları, constraint-lər, NULL qaydaları, tiplər və <Code>RETURNING</Code>-in
          qaytardığı test olunmamış qalır. Hər test run-ı üçün <Term>real database</Term> və rollback olunan
          transaction-da işləyən hər test bunların hamısını test etmək üçün kifayət qədər sürətlidir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="Mock-un buraxdıqları">
            typo-lu column, <Code>is null</Code> əvəzinə <Code>= null</Code>, unique conflict, row-suz{' '}
            <Code>RETURNING</Code>, string kimi qayıdan bigint count-lar.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Hər run-a bir database">
            birdəfəlik server (Docker, Testcontainers, lokal cluster), hər run üçün təzə database, migration-lar{' '}
            <Code>before()</Code>-da bir dəfə tətbiq olunur.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Hər test-ə rollback">
            <Code>beforeEach</Code>-də <Code>begin</Code>, <Code>afterEach</Code>-də <Code>rollback</Code>. Hər test
            eyni data-dan başlayır, test-lər bir-birinə sızmır və təmizləməyə heç nə qalmır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Repository kodunu production-dakı eyni database engine və versiyasına qarşı test et. Heç vaxt mock olunmuş query funksiyasına qarşı yox.',
            'Hər test run-ına öz database-ini, hər test-ə isə rollback olunan öz transaction-ını ver.',
            'Schema-nı real migration-larınla yarat ki, test-lər ship etdiyin schema-nı yoxlasın.',
            'Database-in qərar verdiklərini test et: conflict-lər, constraint-lər, NULL-lar, default-lar, sıralama, driver-in qaytardığı tiplər.',
            'Yuxarıdakı kodun test-lərində database-i yox, repository-ni mock et.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Rollback commit-ləri gizlədir">
            Özü commit edən və ya öz connection-ını açan kod test-in transaction-ından qaçır. Test-in client-ini ötür və
            ya savepoint işlət. Real concurrency lazım olan koda ayrı connection-lar və real təmizləmə lazımdır: bax{' '}
            <LessonLink course="pg" slug="lost-updates">
              PostgreSQL kursu
            </LessonLink>
            .
          </Trap>
          <Trap title="SQLite və ya pg-mem Postgres deyil">
            In-memory əvəzedici öz qaydaları olan fake-dir: fərqli tiplər, fərqli ON CONFLICT davranışı, olmayan
            imkanlar. Orada keçən test-lər Postgres-də fail ola bilər.
          </Trap>
          <Trap title="Nümunənin düzəlişi">
            <Code>on conflict (name) do update set name = excluded.name returning id</Code> mövcud row-un id-sini
            qaytarır. Ya da insert heç nə qaytarmayanda id-ni select et.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə Node 20-də <Code>node:test</Code> və <Code>pg</Code> ilə, hər run üçün yaradılan təzə PostgreSQL 18
            database-ə qarşı, vaxtsız ✔ / ✖ sətirləri çap edən kiçik reporter vasitəsilə işləyir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="rename() üçün birinci test-i approve edərdinmi? Runner nə çap edir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. O, SQL-in “update tags” saxladığını yoxlayır, typo ilə birlikdə saxlayır da. nmae adlı column olmadığını yalnız Postgres bilir. SQL mətnini assert etmək query-ni yox, string-in yazılışını test edir."
          />
          <Quiz
            filename="predict.js"
            question="İki test transaction-suz bir connection paylaşır. Nə çap olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Birinci test-in row-u hələ oradadır, ona görə ikinci 1 row görür. Tərs ardıcıllıqla hər ikisi keçir: ardıcıllıqdan asılı test-lər. beforeEach-də begin və afterEach-də rollback bunu düzəldir."
          />
          <Quiz
            filename="predict.js"
            question="Post 1 heç vaxt silinməyib. ACTIVE neçə row tapır?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="SQL-də istənilən şey = null true yox, null-dır, ona görə heç bir row uyğun gəlmir. deleted_at is null yaz. Mock olunmuş query test müəllifinin gözlədiyi row-ları qaytarardı."
          />
        </div>
      </Section>
    </Article>
  )
}
