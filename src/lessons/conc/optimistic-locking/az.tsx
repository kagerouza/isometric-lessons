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
 * Azerbaijani copy for "Optimistic locking with a version column". Technical terms (version, row, update, select,
 * lock, rowCount, retry, conflict, tab…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Ana sənədi açır',
    caption:
      'Row datasının yanında version nömrəsi saxlayır. Ana-nın tab-ı title-ı və version-u, 1-i yükləyir və redaktə boyunca ikisini də saxlayır.',
  },
  {
    title: 'Ben də onu açır',
    caption:
      'Ben eyni row-u yükləyir və o da version 1 alır. Heç bir tab nəyisə lock etmir: dəqiqələrlə redaktə edə bilərlər və row lock-u bu qədər saxlamaq hamını dayandırardı.',
  },
  {
    title: 'Ana version 1-ə qarşı saxlayır',
    caption:
      'save() yalnız version = 1 olan yerdə, Ana-nın yüklədiyi version-da update edir və həmin statement-də onu 2-yə qaldırır. Uyğun gəlir, ona görə bir row dəyişir.',
  },
  {
    title: 'Ben version 1-ə qarşı saxlayır',
    caption:
      'Ben-in update-i də where version = 1 deyir, amma row indi 2-dədir. Heç bir row uyğun gəlmir, heç nə yazılmır və rowCount 0-dır. Ana-nın title-ı qalır.',
  },
  {
    title: 'Yoxlama və yazı bir statement-dir',
    caption:
      'Version yoxlaması UPDATE-in WHERE-indədir, ona görə database bir addımda yoxlayır və yazır. UPDATE-dən əvvəl version-u SELECT etmək boşluğu yenidən açardı.',
  },
  {
    title: 'Ben yenidən yükləyir',
    caption:
      'rowCount 0 siqnaldır. Ben-in tab-ı row-u yenidən yükləyir və Ana-nın title-ını version 2-də alır. Real tətbiq Ben-ə nəyin dəyişdiyini göstərir və birləşdirməyə imkan verir.',
  },
  {
    title: 'Ben version 2-yə qarşı saxlayır',
    caption:
      'Bu dəfə Ben-in saxladığı version saxlanılanla eynidir, ona görə update uyğun gəlir və row version 3-ə keçir.',
  },
  {
    title: 'Hər saxlama son version-u gördü',
    caption:
      'Version 3 Ben-in title-ını saxlayır, Ana-nınkını görmüş birinin yazdığı. Yoxlama olmasaydı, Ben-in ilk saxlaması Ana-nınkını silərdi və heç kim bilməzdi.',
  },
  {
    title: 'Optimistic: sonda yoxla',
    caption:
      'İnsanlar düşünərkən heç bir lock saxlanılmır; conflict-lər yazı zamanı tapılır. Nadir olanda işlət. Tez-tez olanda retry iş itirir: əvəzinə lock et və ya növbəyə qoy.',
  },
]

export const legend = [
  'yoldakı statement / indicə yazılmış row',
  'tab-ın yüklədiyi kopya, version-u ilə',
  'saxlanılıb',
  'conflict: saxlama heç bir row-a uyğun gəlmədi',
  'boşdadır',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>Optimistic locking</Term> heç bir lock götürmür. Hər row version daşıyır; oxuyan oxuduğu version-u
          saxlayır, yazısı isə “yalnız version hələ də budursa” deyir və onu artırır. Arada kimsə saxlayıbsa, yazı heç
          bir row-a uyğun gəlmir və çağıran digər dəyişikliyi silmək əvəzinə conflict-dən xəbər tutur. İnsan vaxtı
          aparan redaktələrə uyğundur, orada lock saxlamaq mümkün deyil.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Version">
            hər yazının artırdığı integer sütun (və ya <Code>updated_at</Code>, ya da row-un hash-i). Onu data ilə
            client-ə göndər və saxlama ilə geri al.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Şərtli yazı">
            <Code>update … set …, version = version + 1 where id = $1 and version = $2</Code>. Yoxlama və yazı bir
            statement-dir.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Conflict">
            <Code>rowCount === 0</Code>. HTTP-də bu <Code>409 Conflict</Code> və ya <Code>If-Match</Code> ETag ilə{' '}
            <Code>412 Precondition Failed</Code> olur. Sonra yenidən yüklə, birləşdir, retry et.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Version yoxlamasını UPDATE-in WHERE-inə qoy, heç vaxt ondan əvvəlki SELECT-ə yox.',
            'Version-u həmin UPDATE-də artır; version-u heç vaxt dəyişməyən yoxlama heç nə tutmur.',
            'Həmişə rowCount-u oxu: heç nəyə uyğun gəlməyən şərtli update xəta atmır.',
            'Yalnız dəyişiklik yenidən hesablana bilirsə (counter, merge) avtomatik retry et; insanlara öz redaktələrindəki conflict-i göstər.',
            'Retry-ları məhdudlaşdır. Conflict-lər tez-tez olanda optimistic locking boş işə çevrilir: row-u lock et və ya yazıları növbəyə qoy.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Version səhv yerdən gəlir">
            Saxlamadan dərhal əvvəl server-də version-u yenidən oxumaq heç nəyi yoxlamır. Version istifadəçinin
            redaktəsinin əsaslandığı version olmalıdır, client tərəfindən geri göndərilən.
          </Trap>
          <Trap title="Toqquşan timestamp-lər">
            Saniyə dəqiqliyi ilə <Code>updated_at</Code> bir saniyədəki iki saxlamanı dəyişiklik yoxmuş kimi göstərir.
            Integer version və ya database-in qoyduğu mikrosaniyəli timestamp işlət.
          </Trap>
          <Trap title="ORM-lər bunu edir, istəsən">
            Əksər ORM-lər version sütununu dəstəkləyir (<Code>@Version</Code>, <Code>optimisticLock</Code>,{' '}
            <Code>lock_version</Code>) və conflict-də xəta atır. Sütunun sadəcə mövcud yox, konfiqurasiya olunduğunu
            yoxla.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə PostgreSQL 18-də işləyir. Ana və Ben iki browser tab-ını təmsil edir; yükləmə ilə saxlama arasındakı
            redaktə dəqiqələri buraxılıb. Pessimistic alternativ{' '}
            <LessonLink course="pg" slug="lost-updates">
              select … for update
            </LessonLink>
            -dir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bu save()-i təsdiqləyərdinmi? Ana və Ben ikisi də version 1-i yükləyib."
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. WHERE öz işini görür və Ben-in update-i heç nəyə uyğun gəlmir, amma save() rowCount-u nəzərə almır və saved qaytarır. Ben-in dəyişikliyi itir, UI isə işlədiyini deyir. rowCount 0 olanda conflict qaytar."
          />
          <Quiz
            filename="predict.js"
            question="İki çağırış version yoxlaması ilə stock-a bir əlavə edir və conflict-də retry edir. Nə çap olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="İkisi də version 1 oxuyur. a-nın update-i uyğun gəlir və row-u version 2-yə keçirir; b-ninki heç nəyə uyğun gəlmir, ona görə b yenidən oxuyur (n 1, version 2) və ikinci cəhdi uğurlu olur. Heç nə itmir, bir retry bahasına."
          />
          <Quiz
            filename="predict.js"
            question="Bu save version-u yoxlayır, amma heç vaxt artırmır. Nə çap olunur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Version 1 olaraq qalır, ona görə Ben-in update-i yenə uyğun gəlir və Ana-nın title-ının üstünə yazır: itirilmiş update qayıdıb. Yoxlama yalnız hər yazı version-u dəyişəndə işləyir."
          />
        </div>
      </Section>
    </Article>
  )
}
