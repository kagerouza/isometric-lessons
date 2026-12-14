import type { StepCopy } from '../../../components/LessonPlayer'
import {
  Article,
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
 * Azerbaijani copy for "Rollback isn't undo". Technical terms (rollback, roll forward, deploy, migration, down
 * migration, column, session, cache, enum, feature flag…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'v1 theme saxlayır',
    caption:
      'v1 hər istifadəçinin theme-ini theme column-unda saxlayır. Ana dark seçir. Burada bir pg client hər versiyanı onun göndərəcəyi query-ləri göndərərək oynayır.',
  },
  {
    title: 'v2 migration ilə gəlir',
    caption:
      'v2 ayarları JSON prefs column-unda saxlayır. Onun migration-ı theme-i prefs-ə köçürür və theme-i drop edir. Əvvəl migration işləyir, sonra yeni kod çıxır.',
  },
  {
    title: 'v2 işləyir',
    caption:
      'Ben v2 altında qeydiyyatdan keçir və onun theme-i yalnız prefs-də saxlanır. Kimsə v2-də bug tapana qədər hər şey işləyir.',
  },
  {
    title: 'Kodu rollback et',
    caption:
      'Refleks v1-i yenidən deploy etməkdir. Bu, database-i yox, kodu dəyişir: v1 theme istəyir, column isə yoxdur. Rollback yeni bir yolla sınıb.',
  },
  {
    title: 'Down migration',
    caption:
      'Down migration theme-i geri əlavə edir və v1 yenidən işləyə bilir. Amma indi əlavə olunan column boşdur: hər istifadəçinin theme-i null oxunur. Schema qayıtdı; data qayıtmadı.',
  },
  {
    title: 'Data-nı geri köçür',
    caption:
      'Kimsə incident-in ortasında prefs-i theme-ə geri köçürən update yazır. Burada işləyir. Tələsik, production data-sı üzərində yazılıb test olunanda bu, ikinci riskli dəyişiklikdir.',
  },
  {
    title: 'v1 öz formasında yazır',
    caption:
      'v1 geri qayıdarkən köhnə qaydada işləməyə davam edir. Cy qeydiyyatdan keçir və onun theme-i yalnız theme-ə düşür. Onun üçün prefs boş qalır.',
  },
  {
    title: 'Roll forward, yenə sınıq',
    caption:
      'v2 düzəldilir və yenidən deploy olunur. O, prefs oxuyur, Cy-də isə yoxdur: onun theme-i null oxunur. Rollback zamanı yazılan hər sətir v2 üçün səhvdir. Rollback undo deyil; o, daha bir deploy-dur.',
  },
  {
    title: 'Rollback-i darıxdırıcı et',
    caption:
      'v2-ni elə göndər ki, v1 hələ işləsin: theme-i saxla, hər ikisinə yaz, sonrakı release-də drop et. prefs boş olanda v2 theme-ə qayıtsın (quiz 1). Onda rollback sadəcə deploy-dur.',
  },
]

export const legend = [
  'işləyən migration və ya versiya',
  'versiya və ya saxlanan sətir',
  'oxunur, uyğundur',
  'rollback-in sındırdığı və ya itirdiyi',
  'table-ın column-ları',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Rollback köhnə kodu geri qoyur. O, <Term>yeni kodun dəyişdiyi state-i</Term> geri qoymur: migrate etdiyi
          schema-nı, yazdığı sətirləri, yeni formatda qoyub getdiyi session-ları, cache yazılarını və queue mesajlarını.
          Köhnə kod işə düşən an bunların hamısı ilə qarşılaşır. Rollback yalnız köhnə versiya yenisinin yazdığı hər şeyi
          artıq oxuya bilirsə təhlükəsizdir və bu, incident zamanı kəşf edilməməli, deploy-dan əvvəl dizayn edilməlidir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="Geri qayıtmayanlar">
            drop və ya rename olunmuş column-lar, yeni yerə köçürülmüş data, yeni enum dəyərləri, ortaq store-larda yeni
            formatlar (session, cache, queue), artıq göndərilmiş email və ödənişlər.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Down migration-lar">
            data-nı yox, schema-nı qaytarır. Geri əlavə olunan column kimsə data-nı köçürənə qədər boşdur, adətən əl ilə,
            incident zamanı.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Roll forward">
            bunun əvəzinə yeni versiyanın üstündən düzəliş göndər. Çox vaxt daha təhlükəsizdir, amma sürətli pipeline
            tələb edir və hər hansı rollback zamanı yazılan sətirlər yenə oxunmalıdır.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Dizayndan rollback-safe">
            release-lər boyu expand və contract, köhnə və yeni formanı qəbul edən reader-lər, dağıdıcı addımlar isə yalnız
            əvvəlki release özünü sübut edəndən sonra.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Deploy-dan əvvəl soruş: bu, bir saatdan sonra əvvəlki versiyaya qayıtsa, nə sınar? Schema-nı, saxlanan formatları və ortaq store-ları yoxla.',
            'Əvvəlki versiyanı yeni schema ilə işlək saxla: eyni release-də drop və rename yox, əlavə et.',
            'Reader-ləri tolerant et: köhnə və yeni formatı qəbul et, naməlum enum dəyərlərini crash yox, ayrıca hal kimi emal et.',
            'Yeni formatları version field-i ilə yaz və cari versiyaya növbəti formatı onu yazmağa başlamazdan bir release əvvəl oxumağı öyrət.',
            'Riskli davranış üçün feature flag-lərə üstünlük ver: flag-i söndürmək rollback-dən sürətlidir və əlaqəsiz dəyişiklikləri geri qaytarmır.',
            'Rollback-i məşq et: yenisi data yazandan sonra əvvəlki versiyanı staging-ə deploy et.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Session və cache-lər deploy-lardan uzun yaşayır">
            Ortaq session və ya cache store-u v1 qayıdandan sonra da v2-nin yazdığını saxlayır (quiz 2). İstifadəçilər
            logout olur, ya da daha pisi, köhnə kod field-i səhv oxuyur. Formatı version-la və əvvəlki release-də hər iki
            versiyanı oxu.
          </Trap>
          <Trap title="Köhnə kodda yeni dəyərlər">
            v1 v2-nin gətirdiyi status-u heç görməyib. Default-u olmayan switch hər belə sətirdə xəta atır (quiz 3).
            Bütün səhifəni fail etmək əvəzinə naməlum dəyərləri naməlum kimi göstər.
          </Trap>
          <Trap title="Yan təsirlər əbədidir">
            v2 altında göndərilən email-lər, çəkilən kartlar və çağırılan webhook-lar edilmiş qalır. Kodu rollback etmək
            onları geri almır, rollback-dən sonra job-u təkrarlamaq isə onları iki dəfə göndərə bilər: bax{' '}
            <LessonLink course="conc" slug="idempotency-keys">
              Idempotency keys
            </LessonLink>
            .
          </Trap>
          <Trap title="Console nə göstərir">
            Database real PostgreSQL 18-dir. Hər iki versiya hər birinin göndərəcəyi query-ləri göndərən bir pg client ilə
            simulyasiya olunur; real rollback əvvəlki build-i yenidən deploy edir. Schema-nı təhlükəsiz dəyişmək yolu{' '}
            <LessonLink course="ship" slug="deploy-order">
              Migrations and deploy order
            </LessonLink>{' '}
            dərsindədir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bu pull request-i approve edərdinmi? v2 prefs əlavə edir, theme yazmağa davam edir və theme-i yalnız sonrakı release-də drop edir. Sonra v2 v1-ə rollback, sonra yenidən irəli edilir. Hər versiya nə oxuyur?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Bəli. v1 hər sətirdə, v2-nin yazdığı Ben-inkində də theme tapır. v2-yə qayıdanda Cy-nin prefs-i yoxdur, ona görə reader theme-ə qayıdır. Hər iki istiqamət işləyir, ona görə rollback sadəcə növbəti deploy-dur."
          />
          <Quiz
            filename="predict.js"
            question="v2 session-u yeni formatda saxladı, sonra v1-ə rollback olundu. İstifadəçi yenidən klikləyir. s1 kimdir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="v1 userId axtarır, v2 isə onu heç yazmayıb, ona görə v2 altında yaradılan hər session rollback-dən sonra logout olur. Version field-ini artır və yeni formatı göndərməzdən əvvəl köhnə release-ə onu oxumağı öyrət."
          />
          <Quiz
            filename="predict.js"
            question="v2 refunded status-u əlavə etdi. v1-ə rollback-dən sonra orders səhifəsi hər order-ə label verir. Nə çap olunur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="v1 tanımadığı dəyərdə xəta atır. Siyahıda belə bir sətir bütün səhifəni sındıra bilər. Naməlum dəyərlər üçün təhlükəsiz fallback yeni dəyər gətirilməzdən bir release əvvəl olmalıdır."
          />
        </div>
      </Section>
    </Article>
  )
}
