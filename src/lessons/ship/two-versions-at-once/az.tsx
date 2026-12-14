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
 * Azerbaijani copy for "Two versions at once". Technical terms (deploy, rolling deploy, canary, rollback, field,
 * enum, JSON, row, status, round robin, migration, expand, contract…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'v1 işləyir',
    caption:
      'v1 hər order-i total və status olan JSON document kimi saxlayır. Onun ekranları iki status bilir, paid və shipped, və total-ı toFixed ilə format edir.',
  },
  {
    title: 'v2 formanı dəyişir',
    caption:
      'v2 total-ın adını amount-a dəyişir və yeni status əlavə edir: refunded. v2-nin öz test-lərində hər order yeni formadadır, ona görə hər şey keçir.',
  },
  {
    title: 'İkisi eyni anda işləyir',
    caption:
      'Rolling deploy instance-ları bir-bir əvəz edir, ona görə dəqiqələrlə hər iki versiya traffic alır. Round robin ilk order-i v1-ə göndərir.',
  },
  {
    title: 'v2 yeni formanı yazır',
    caption:
      'Növbəti order v2-yə gedir: total əvəzinə amount və v1-in heç görmədiyi status. Hər iki row eyni cədvəldədir.',
  },
  {
    title: 'Köhnə köhnəni oxuyur',
    caption: 'v1 öz order-ini oxuyanda həmişəki kimi işləyir.',
  },
  {
    title: 'Yeni köhnəni oxuyur',
    caption:
      'v2 özündən əvvəl yazılmış order-i oxuyur. amount yoxdur, ona görə xətasız "undefined" göstərir. Deploy-dan əvvəlki hər row belə görünür.',
  },
  {
    title: 'Köhnə yenini oxuyur',
    caption:
      'v1 v2-nin order-ini oxuyur. total undefined-dır və undefined.toFixed throw edir: request 500 ilə uğursuz olur. Deploy yarıdadır və v1 təzə data-da crash olur.',
  },
  {
    title: 'Oxumaların yarısı işləyir',
    caption:
      'Yalnız versiyanın öz data-sı ilə görüşdüyü oxumalar işləyir. Rollback da kömək etmir: v2-nin yazdığı row-lar cədvəldə qalır və v1 onlarda hələ də crash olur.',
  },
  {
    title: 'Əvvəl tolerant, sonra additive',
    caption:
      'Düzəliş iki release tələb edir. Əvvəlcə v1 naməlum status-u olduğu kimi göstərməyi öyrənir. Sonra v2 amount yazır, total yazmağa davam edir və oxuyanda total-a qayıdır.',
  },
  {
    title: 'Hər cüt işləyir',
    caption:
      'Hər iki versiya hər iki order-i oxuyur. Sonra, heç yerdə v1 qalmayanda, üçüncü release total yazmağı dayandıra bilər: expand, migrate, sonra contract.',
  },
]

export const legend = [
  'yolda olan write və ya deploy',
  'işləyən versiya, saxlanmış row',
  'uyğun / düzgün oxundu',
  'uyğunsuz / səhv və ya uğursuz oxuma',
  'sındığı yer',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Deploy bir an deyil. Rolling deploy, canary və ya rollback zamanı <Term>iki versiya eyni anda işləyir</Term>,
          eyni database, queue və cache-lərə qarşı, və hər biri digərinin yazdığını oxuya bilər. Ona görə saxlanan
          data-ya hər dəyişikliyin razı salmalı olduğu dörd oxucu var: köhnə kod köhnə data-da, yeni köhnədə, köhnə
          yenidə və yeni yenidə. Test-lər adətən yalnız birincini və sonuncunu yoxlayır. Ad dəyişmə, yeni enum dəyəri və
          ya yeni JSON forması ortadakı ikisini sındırır: biri crash olur, digəri xətasız səhv data göstərir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="Köhnə yenini oxuyur">
            köhnə versiya heç bilmədiyi field və dəyərlərlə qarşılaşır. Sərt kod throw edir; boş kod onları səssizcə atır
            və ya səhv oxuyur.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Yeni köhnəni oxuyur">
            deploy-dan əvvəl yazılmış hər row-da yeni field yoxdur. Onun olduğunu fərz edən kod <Code>undefined</Code>,{' '}
            <Code>NaN</Code> və ya default göstərir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Tolerant oxucular">
            naməlum field-lərə məhəl qoymur, naməlum dəyərləri təhlükəsiz bir şey kimi göstərir və olmayan field-lər üçün
            ehtiyat yola keçir. Bu, ona ehtiyacı olan dəyişiklikdən <em>əvvəl</em> göndərilməlidir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Additive dəyişikliklər">
            yeni field-i əlavə et və köhnəsini yazmağa davam et (expand), oxucuları keçir, köhnə field-i isə yalnız heç
            bir işləyən versiya onu oxumayanda sil (contract).
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Saxlanan data-ya hər dəyişiklik üçün dörd cütü yoxla: köhnə/yeni kod köhnə/yeni data-nı oxuyur.',
            'Field-in adını və ya tipini bir release-də dəyişmə. Yenisini əlavə et, ikisini yaz, oxucuları keçir, sonra köhnəni sil.',
            'Yeni dəyərlər (status-lar, event tipləri) üçün tolerantlığı hər hansı kod onları yazmazdan bir release əvvəl göndər.',
            'Tolerant səssiz default demək deyil: 0-a çevrilən olmayan rəqəm report-ları korlayır (quiz 1).',
            'Yeni kodun ehtiyac duyduğu schema dəyişiklikləri koddan əvvəl çıxır (quiz 2).',
            'Rollback-ı fərz et: köhnə versiya yeninin yazdığı hər şeyi hələ də oxuya bilməlidir.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Rollback data-nı geri qaytarmır">
            Kodu rollback etmək yeni versiyanın yazdığı row-ları, mesajları və cache entry-ləri saxlayır. Köhnə versiya
            onları oxuya bilmirsə, rollback da crash olur. Bax:{' '}
            <LessonLink course="ship" slug="rollback">
              Rollback
            </LessonLink>
            .
          </Trap>
          <Trap title="Təkcə database deyil">
            Queue mesajları, cache entry-ləri, cookie-lər, JWT claim-ləri və köhnə mobil app-lərə API cavabları da
            saxlanan data-dır, çox vaxt onları yazan deploy-dan çox sonra oxunur.
          </Trap>
          <Trap title="Səssiz forma dəyişiklikləri">
            String siyahısını object siyahısına çevirmək köhnə oxucuların çoxunda throw etmir: <Code>join</Code>{' '}
            <Code>[object Object]</Code> çap edir (quiz 3). Əvəzinə yeni formaya yeni field adı ver.
          </Trap>
          <Trap title="Console nəyi göstərir">
            Cədvəl əsl PostgreSQL-dir. İki versiya bir script-də iki object-dir, hər birində öz release-inin göndərəcəyi
            read və write kodu, <Code>deploy()</Code> isə round-robin load balancer arxasındakı rolling deploy-u əvəz
            edir. Eyni ideya ilə schema dəyişiklikləri{' '}
            <LessonLink course="pg" slug="safe-migrations">
              Safe migrations
            </LessonLink>{' '}
            və{' '}
            <LessonLink course="ship" slug="deploy-order">
              deploy order
            </LessonLink>{' '}
            dərslərindədir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bu pull request-i approve edərdinmi? v1-i olmayan field-lərə qarşı tolerant edir ki, v2 total əvəzinə amount yaza bilsin. 30-luq iki paid order üçün v1-in revenue report-u nə deyir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. Heç nə crash olmur, amma v2-nin yazdığı hər order 0 sayılır və report v1 işlədiyi müddətcə səhvdir, saxlanırsa daha uzun. Tolerantlıq crash-ların qarşısını alır; olmayan dəyəri oxuya bilməz. v2 total yazmağa davam etməlidir."
          />
          <Quiz
            filename="predict.mjs"
            question="v2-nin kodu işləyir və yeni status yazır. Dəyəri PostgreSQL enum-una əlavə edən migration-ı sonra işləyir. Nə olur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Migration işləyənə qədər database dəyəri rədd edir, ona görə arada hər refund uğursuz olur. Kodun ehtiyac duyduğu dəyişikliklər əvvəl gedir: enum dəyərini əlavə et, onu yazan kodu deploy et, hər ikisindən əvvəl isə oxucuları tolerant et."
          />
          <Quiz
            filename="predict.js"
            question="v2 item-ləri adi string-lər əvəzinə sku və quantity olan object-lər kimi saxlayır. v1 hələ də order-ləri göstərir. Nə çap edir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Xəta yoxdur, sadəcə v2-nin yazdığı hər order-də, v1-in render etdiyi hər ekranda və ya email-də [object Object]. Yeni formanı yeni field altına qoy (lines) və köhnə oxucular üçün items yazmağa davam et."
          />
        </div>
      </Section>
    </Article>
  )
}
