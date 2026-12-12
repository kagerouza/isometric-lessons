import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Constraints as a safety net". Technical terms (constraint, session, transaction, row, index,
 * commit, rollback, insert, unique, check, foreign key…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Qaydası olmayan cədvəl',
    caption:
      'users cədvəlində bir sütun var, email, və heç nə onun unique olmalı olduğunu demir. Tətbiq insert-dən əvvəl yoxlayacağına söz verir. İki session, a və b, eyni ünvanı eyni anda qeydiyyatdan keçirir.',
  },
  {
    title: 'a yoxlayır: boşdur',
    caption: 'a transaction açır və ana@x-i axtarır. Row yoxdur, ona görə ünvan boş görünür.',
  },
  {
    title: 'b yoxlayır: o da boşdur',
    caption:
      'b eyni yoxlamanı a hələ heç nə insert etməmiş işlədir. O da row tapmır. Hər iki yoxlama işlədiyi an üçün düzgündür.',
  },
  {
    title: 'a insert və commit edir',
    caption: 'a öz yoxlamasına əsasən ana@x-i insert edir və commit edir. Bir row, nəzərdə tutulduğu kimi.',
  },
  {
    title: 'b dublikat insert edir',
    caption:
      'b artıq köhnəlmiş öz yoxlamasına əsasən hərəkət edir. Bazada ikinci ana@x-i qadağan edən heç nə yoxdur, ona görə insert uğurlu olur və b commit edir.',
  },
  {
    title: 'İki hesab, bir email',
    caption:
      'Yoxlama iki dəfə keçdi, çünki session başqa session-ın hələ commit etmədiyi row-ları görə bilmir. Kodda check-then-insert nə qədər diqqətlə yazılsa da yarışdır.',
  },
  {
    title: 'UNIQUE constraint əlavə et',
    caption:
      'Eyni cədvəl, boşaldılıb, indi unique (email) ilə. Postgres bunu unique index ilə təmin edir: hər insert uğurlu olmazdan əvvəl öz key-ini orada axtarmalıdır.',
  },
  {
    title: 'a insert edir, hələ commit yoxdur',
    caption:
      'a transaction içində ana@x-i insert edir. Row və onun index entry-si var, amma commit olunmayıb: digər session-lar row-u hələ görmür.',
  },
  {
    title: 'b index-də gözləyir',
    caption:
      'b eyni email-i insert edir. Index həmin key üçün a-nın commit olunmamış entry-sini tapır. b hələ a-nın commit edəcəyini bilmir, ona görə gözləyir; server wait_event_type Lock göstərir.',
  },
  {
    title: 'a commit edir, b uğursuz olur',
    caption:
      'a commit edir, key birdəfəlik tutulur və b-nin insert-i unique violation ilə uğursuz olur. a rollback etsəydi, əvəzinə b-nin insert-i uğurlu olardı.',
  },
  {
    title: 'Timing nə olursa olsun, bir row',
    caption:
      'b rollback edir və cədvəldə bir row qalır. Xoş mesaj üçün yoxlamanı kodda saxla, amma qərarı constraint versin, onun xətasını isə "email tutulub"-a çevir.',
  },
]

export const legend = [
  'yoldakı statement',
  'session vəziyyəti, yoxlama nəticəsi, commit olunmamış row, index',
  'commit olunmuş row',
  'dublikat, gözləyir və ya uğursuz',
  'boşdadır',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Tətbiq kodundakı yoxlama keçmiş haqqında suala cavab verir: baxanda bu email boş idimi? Insert işləyənə qədər
          başqa session eyni email-i insert edə bilər, session isə başqasının commit etmədiyi row-ları görmür.{' '}
          <Term>Constraint</Term> yazı anında baza tərəfindən hər row-a qarşı yoxlanılır, commit olunub-olunmamasından
          asılı olmayaraq. Concurrency altında dayanan yeganə yoxlama budur.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="UNIQUE və PRIMARY KEY">
            unique index-ə söykənir. Insert öz key-ini orada axtarır; başqa transaction eyni key üçün commit olunmamış
            entry saxlayırsa, insert həmin transaction-ın commit edib-etmədiyini gözləyir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="NOT NULL və CHECK">
            hər insert və update-də row-row yoxlanılır. CHECK şərti true <em>və ya NULL</em> olanda keçir, ona görə
            boş dəyər də səhvdirsə, onu NOT NULL ilə birlikdə işlət.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="FOREIGN KEY">
            istinad olunan row mövcud olmalıdır və ona işarə edən row-lar varkən silinə bilməz (əgər{' '}
            <Code>on delete cascade</Code> və ya <Code>set null</Code> seçməmisənsə).
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Vacib olan hər invariant schema-ya gedir: NOT NULL, UNIQUE, CHECK, FOREIGN KEY.',
            'Xoş mesaj üçün yoxlamanı kodda saxla, amma əsl cavab constraint xətasıdır: unique_violation-ı (SQLSTATE 23505) tut və "artıq tutulub" yaz.',
            'Constraint-lərə ad ver (constraint one_email unique …) ki, xətalar və migration-lar oxunaqlı bir şeyə istinad etsin.',
            'Böyük-kiçik hərfə və boşluqlara baxmayan unikallıq expression üzərində unique index tələb edir, məsələn lower(email).',
            'INSERT … ON CONFLICT DO NOTHING / DO UPDATE "yoxdursa insert et"-i bir atomic statement-ə çevirir.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Transaction check-then-insert-i düzəltmir">
            Nümunə hər iki yoxlamanı transaction-larda işlədir və yenə də iki row insert edir. Read Committed hələ
            mövcud olmayan row-ları kilidləmir; digər insert-i yalnız unique index görür.
          </Trap>
          <Trap title="CHECK NULL-u buraxır">
            <Code>check (qty &gt;= 0)</Code> NULL miqdarı qəbul edir, çünki şərt false yox, NULL-dur. Dəyər
            məcburidirsə, <Code>not null</Code> əlavə et.
          </Trap>
          <Trap title="UNIQUE çoxlu NULL-a icazə verir">
            İki NULL bərabər deyil, ona görə unique sütun istənilən sayda NULL saxlaya bilər. Bu səhvdirsə, Postgres
            15+ <Code>unique nulls not distinct</Code> təklif edir. NULL tələləri dərsi bunu göstərir.
          </Trap>
          <Trap title="Console nə göstərir">
            Dərs PostgreSQL 18-də node-postgres ilə təzə database-də işləyir. Quiz-lər psql script-ləridir:{' '}
            <Code>\t \a</Code> hər sətirdə bir çılpaq dəyər yazır, <Code>\set VERBOSITY terse</Code> isə hər xətanın
            yalnız ERROR sətrini saxlayır.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.sql"
            question="NOT NULL və CHECK-ə qarşı üç insert. Hansılar uğursuz olur və neçə row qalır?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Birinci insert NOT NULL-u, ikincisi CHECK-i pozur. Üçüncü keçir: NULL qty üçün qty >= 0 NULL-dur, CHECK isə yalnız false-u rədd edir. Bir row saxlanılır, miqdarsız."
          />
          <Quiz
            filename="predict.sql"
            question="Böyük-kiçik hərfə baxmadan unique olmalı ünvanlar üçün unique(email)-i təsdiqləyərdinmi?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Xeyr. Adi unique constraint string-ləri dəqiq müqayisə edir, ona görə ana@x.com və Ana@X.com ikisi də saxlanılır. lower(email) üzərindəki unique index kiçik hərfə salınmış dəyərləri müqayisə edir və ikinci ünvanı rədd edir."
          />
          <Quiz
            filename="predict.sql"
            question="Order 2 yoxdur və order 1-in line-ları var. Nə uğursuz olur və neçə line qalır?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="İki row-luq insert bütövlükdə uğursuz olur, çünki (2, 'ink') olmayan order-ə işarə edir, ona görə hətta (1, 'pen') də saxlanılmır. Növbəti insert uğurludur. Order 1-i silmək hələ ona istinad edən line olduğu üçün uğursuz olur, ona görə bir line qalır."
          />
        </div>
      </Section>
    </Article>
  )
}
