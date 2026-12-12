import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Money and time". Technical terms (float8, numeric, timestamp, timestamptz, session,
 * time zone, instant, Date, string…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Session-ın time zone-unu sabitlə',
    caption:
      'Hər connection-ın default olaraq server-dən və ya client-dən gələn TimeZone ayarı var. Nümunə əvvəlcə onu UTC edir ki, çıxış hər maşında eyni olsun.',
  },
  {
    title: 'Eyni 0.1, iki tip',
    caption:
      'Üç row, hər birində 0.1 iki dəfə: bir dəfə float8 kimi, yəni binary floating-point ədəd, bir dəfə də numeric(12, 2) kimi, nöqtədən sonra iki rəqəmli dəqiq decimal.',
  },
  {
    title: 'float8 binary kəsrləri toplayır',
    caption:
      '0.1-in dəqiq binary forması yoxdur, ona görə float8 ən yaxın double-u saxlayır. Üçü toplananda 0.30000000000000004 alınır, JavaScript-in 0.1 + 0.1 + 0.1 üçün verdiyi cavabın eynisi.',
  },
  {
    title: 'numeric dəqiq qalır',
    caption:
      'numeric decimal rəqəmləri toplayır, ona görə cəm düz 0.30-dur. node-postgres onu "0.30" string-i kimi qaytarır: JavaScript number-ə çevirmək binary xətanı geri gətirərdi.',
  },
  {
    title: 'Hər ikisinə 09:00 yaz',
    caption:
      'Hər iki sütun 2026-03-01 09:00 mətnini alır. timestamptz onu session zone-unda, UTC-də oxuyur və həmin instant-ı saxlayır. timestamp isə divar saatı mətnini saxlayır, heç bir zone olmadan.',
  },
  {
    title: 'Session-ı Bakıya köçür',
    caption:
      'Eyni row-lar, eyni connection, yeni ayar: Asia/Baku UTC+4-dür. Saxlanılan heç nə dəyişmir. Yalnız dəyərlərin necə oxunub göstərildiyi dəyişir.',
  },
  {
    title: 'timestamp yerindən tərpənmir',
    caption:
      'timestamp hələ də 09:00 deyir. O, heç vaxt hansı 09:00 olduğunu bilmirdi: Bakıda, Londonda, yoxsa server-də. Hər oxuyan zone-u təxmin etməlidir.',
  },
  {
    title: 'timestamptz eyni instant-ı göstərir',
    caption:
      'timestamptz 13:00+04 göstərir: 09:00 UTC ilə eyni instant, Bakı session-ı üçün yazılıb. Adına baxmayaraq, o, zone saxlamır, yalnız instant saxlayır və çıxışda çevirir.',
  },
  {
    title: 'JavaScript Date alır',
    caption:
      'node-postgres timestamptz-ni JavaScript Date-ə çevirir. Date də instant-dır, ona görə yolda heç nə itmir.',
  },
  {
    title: 'Instant salamat qaldı',
    caption:
      'toISOString instant-ı UTC-də yazır: 09:00Z, içəri girənin tam özü. Session zone-u yalnız bazanın onu necə göstərdiyini dəyişdi.',
  },
  {
    title: 'Default seçiləcək iki tip',
    caption:
      'Pul: numeric və ya qəpiklərin integer sayı, heç vaxt float. Zaman anları: timestamptz. Format edənə qədər dəyərləri JavaScript-də string və ya Date kimi saxla.',
  },
]

export const legend = ['bu addımda diqqətdə', 'cədvəldə saxlanılıb', 'dəqiq / eyni instant', 'yuvarlaqlaşdırma xətası', 'zone-suz / ayar']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Hər iki bug düzgün görünən, amma nəzərdə tutduğundan bir az fərqli şey saxlayan tipdən gəlir.{' '}
          <Term>float8</Term> ən yaxın binary kəsri saxlayır, ona görə əksər decimal məbləğlər cüzi fərqlənir və bu fərq
          toplandıqca böyüyür. <Term>timestamp</Term> zone-suz divar saatı göstəricisini saxlayır, ona görə eyni dəyər
          fərqli yerlərdəki oxuyanlar üçün fərqli anlar deməkdir. Heç biri xəta vermir; sadəcə cəmlər bir az səhv, vaxtlar
          isə bir neçə saat sürüşmüş çıxır.
        </p>
        <KeyList>
          <KeyItem swatch="bg-micro" name="numeric">
            dəqiq decimal hesablama. <Code>numeric(12, 2)</Code> girişdə iki rəqəmə yuvarlaqlaşdırır, yarımı sıfırdan
            uzağa. node-postgres onu string kimi qaytarır, ona görə kodun necə işləyəcəyinə qərar verənə qədər heç nə
            itmir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="timestamptz">
            instant saxlayır (içəridə UTC) və girişdə və çıxışda session-ın <Code>TimeZone</Code>-una çevirir.
            node-postgres <Code>Date</Code> qaytarır, o da instant-dır.
          </KeyItem>
          <KeyItem swatch="bg-neutral" name="timestamp">
            09:00 mətnini saxlayır və başqa heç nə. Onu yalnız həqiqətən zone-u olmayan yerli vaxtlar üçün işlət, məsələn
            “mağaza hər şəhərdə 09:00-da açılır”.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Pul sabit scale-li numeric və ya qəpiklərin integer sayıdır. Heç vaxt float8 və ya real.',
            'Zaman anları timestamptz-dir. timestamp sütununa hamının hansı zone-u fərz etməli olduğunu deyən comment lazımdır.',
            'Pulu SQL-də və ya JavaScript-də decimal kitabxanası ilə müqayisə et və topla; toplamazdan əvvəl numeric-i heç vaxt Number() ilə parse etmə.',
            'Session TimeZone-u timestamptz-nin necə oxunub yazıldığını dəyişir, nəyin saxlandığını heç vaxt.',
            'Instant-ları bazaya offset-li ISO string və ya Date obyekti kimi göndər ki, session zone-u onları yenidən yozmasın.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="node-postgres timestamp-i Node-un zone-unda oxuyur">
            Adi <Code>timestamp</Code> dəyərinin zone-u yoxdur, ona görə node-postgres <Code>Date</Code>-i Node prosesinin
            lokal time zone-unda qurur. Eyni row laptop-da və UTC container-də fərqli instant-lar verir.
          </Trap>
          <Trap title="money tipi">
            Postgres-də <Code>money</Code> tipi də var. Onun çıxışı <Code>lc_monetary</Code> ayarından asılıdır və bir
            valyuta saxlayır. <Code>numeric</Code> və ayrıca valyuta sütununu üstün tut.
          </Trap>
          <Trap title="Literal sütunun tipini alır">
            <Code>{"where at = '2026-03-01 09:00+04'"}</Code> <Code>timestamp</Code> sütununda literal-ı timestamp kimi
            oxuyur və +04-ü atır. Instant nəzərdə tutursansa, onu <Code>::timestamptz</Code> ilə cast et.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə PostgreSQL 18-də node-postgres ilə işləyir və session zone-unu özü təyin edir, ona görə çıxış hər
            maşında eynidir. Asia/Baku il boyu UTC+4-dür.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Qiymətləri float8 kimi saxlayan səbəti təsdiqləyərdinmi? Yoxlama nə çap edir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="float8-də 0.1 + 0.2 = 0.30000000000000004-dür, ona görə bərabərlik yoxlaması uğursuz olur, cəm də xətanı daşıyır. node-postgres float8-i JavaScript number kimi qaytarır. Təsdiqləmə: numeric(12, 2) və ya integer qəpik işlət."
          />
          <Quiz
            filename="predict.sql"
            question="numeric(12, 2) 0.125, 0.135 və 1 / 3.0 alır. Nə saxlanılır?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="numeric girişdə sütunun scale-inə yuvarlaqlaşdırır, yarımı sıfırdan uzağa: 0.125 0.13, 0.135 isə 0.14 olur (banker's rounding deyil). 1 / 3.0 çoxlu rəqəmlə dəqiq hesablanır, sonra 0.33-ə yuvarlaqlaşdırılır."
          />
          <Quiz
            filename="predict.sql"
            question="timestamp sütunu instant ilə müqayisə olunur. Hər session nə cavab verir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="timestamp-i timestamptz ilə müqayisə etmək timestamp-i session zone-u ilə çevirir. UTC-də 09:00 09:00 UTC deməkdir, bu da 05:00 UTC deyil. Bakıda 09:00 09:00+04 deməkdir və uyğun gəlir. Eyni sorğu connection ayarından asılı olaraq fərqli cavab verir."
          />
        </div>
      </Section>
    </Article>
  )
}
