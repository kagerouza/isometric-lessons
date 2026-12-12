import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Multi-column indexes". Technical terms (index, entry, run, plan, Index Scan, Bitmap, Seq Scan,
 * Sort, skip scan, ORDER BY, LIMIT, INCLUDE…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Əvvəl customer, sonra tarix',
    caption:
      '(customer, created) üzərindəki index entry-ləri əvvəlcə customer-ə görə sıralayır; yalnız eyni customer-li entry-lər tarixə görə sıralanır. Telefon kitabçası kimi: soyad, sonra ad.',
  },
  {
    title: 'Birinci sütun: bir run',
    caption:
      "Customer 7-nin 200 entry-sinin hamısı yan-yana durur, ona görə customer = 7 index-in bir bitişik aralığıdır: Index Cond (customer = 7).",
  },
  {
    title: 'Bitmap scan-lar əvvəlcə toplayır',
    caption:
      'Bir o qədər page-də 200 row: Bitmap Index Scan əvvəlcə uyğunluq olan hər page-i işarələyir, sonra Bitmap Heap Scan həmin page-ləri page sırası ilə bir dəfə oxuyur.',
  },
  {
    title: 'Hər iki sütun: bir entry',
    caption:
      "customer = 7 and created = '2026-03-01' run-ı onun içindəki həmin tarixli entry-lərə qədər daraldır. Hər iki şərt Index Cond-dadır, Index Scan isə row-u götürür.",
  },
  {
    title: 'Tək ikinci sütun',
    caption:
      "created = '2026-03-01' 200 fərqli customer-in 548 order-inə uyğun gəlir: hər birinin run-ında kiçik bir parça, bütün index-ə səpələnib. Vahid aralıq yoxdur, ona görə Postgres cədvəli oxuyur: Seq Scan.",
  },
  {
    title: 'Artıq sıralıdır',
    caption:
      'Customer 7-nin run-ında entry-lər created-ə görə sıralanıb. ORDER BY created DESC LIMIT 5 run-ı sonundan geriyə oxuyur və beş entry-dən sonra dayanır. Sort node-u yoxdur.',
  },
  {
    title: 'Sütunları istifadəyə görə sırala',
    caption:
      '= ilə müqayisə olunan sütunları əvvələ, aralıq və ya sıralama üçün işlənəni sona qoy. (customer, created) customer, customer + created və customer ORDER BY created üçün işləyir, tək created üçün yox.',
  },
]

export const legend = [
  'sorğunun istədiyi entry-lər',
  'sakit index entry-ləri',
  'tapılan entry-lər, götürülən row-lar',
  'bütün cədvəl oxundu',
  'heap oxunmadı',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>Multi-column index</Term> birinci sütununa görə sıralayır, ikinciyə görə isə yalnız birincinin bərabər
          dəyərləri arasında. Ona görə birinci sütunun bir dəyəri üçün entry-lər ikinci sütuna görə sıralanmış bir
          bitişik <Term>run</Term> təşkil edir. Sorğu baştakı sütunları <Code>=</Code> ilə sabitləyib növbəti sütunu
          aralıq və ya ORDER BY üçün işlədəndə index-dən səmərəli istifadə edə bilir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="Baştakı sütun">
            <Code>customer = 7</Code> bir run-dır. <Code>created = …</Code> və ya <Code>created &gt; …</Code> əlavə
            etmək run-ı daha da daraldır.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Pulsuz sıralama">
            run daxilində ikinci sütun artıq sıralıdır, ona görə <Code>ORDER BY created LIMIT n</Code> n entry oxuyub
            dayanır.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Tək ikinci sütun">
            onun uyğunluqları hər run-a səpələnib. Adətən Seq Scan; birinci sütunun cəmi bir neçə fərqli dəyəri olanda
            PostgreSQL 18 skip scan edə bilir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            '(a, b) üzərindəki index a = ?, a = ? and b = ?, a = ? and b > ? və a = ? ORDER BY b üçün işləyir.',
            '= ilə müqayisə olunan sütunları əvvələ, aralıq və ya sıralama sütununu sona qoy.',
            'Birinci sütunda aralıq ikincinin axtarışı daraltmasına mane olur: a > ? and b = ? bütün a aralığını scan edir.',
            '(a, b) üzərindəki index (a) üzərindəki ayrıca index-i lazımsız edir; tək sütunlunu sil.',
            'Real sorğuların üçün planlaşdır: əvvəlcə onları yaz, sonra index-i dizayn et, tərsinə yox.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Sütun sırası yerini dəyişə bilməz">
            (customer, created) və (created, customer) eyni entry-ləri fərqli sırada saxlayır. Onlardan yalnız biri
            customer = ?-ni vahid run edir.
          </Trap>
          <Trap title="Skip scan plan deyil">
            PostgreSQL 18 (status, created)-i created = ? üçün hər status-a bir axtarışla işlədə bilir. Bu, status-un 3
            dəyəri olduğu üçün işləyir; minlərlə customer ilə planner, 5-ci addımda göründüyü kimi, Seq Scan seçir.
          </Trap>
          <Trap title="Həddən artıq sütun">
            Hər əlavə sütun entry-ləri genişləndirir və index-i böyüdür. Sütunu yalnız sorğu ona görə filter və ya
            sıralama edəndə əlavə et; INCLUDE (col) sütunu ona görə sıralamadan index-only scan-lar üçün saxlayır.
          </Trap>
          <Trap title="Console nə göstərir">
            PostgreSQL 18-in COSTS OFF ilə psql çıxışı, ona görə yalnız plan-ın forması yazılır. Quiz-lər yalnız plan-ın
            node adlarını yazır.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Index (status, created)-dir, cəmi üç status var. Tək created üçün işlənirmi?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Bəli, PostgreSQL 18-də. 3 status ilə index həmin tarix üçün hər status-a bir dəfə axtarıla bilir, bu skip scan-dır və cədvəli oxumaqdan ucuzdur. Köhnə versiyalar və ya çox dəyərli birinci sütun Seq Scan verir."
          />
          <Quiz
            filename="predict.js"
            question="Customer-ə görə order-ləri sürətləndirmək üçün (customer) üzərinə index əlavə edən PR-ı təsdiqləyərdinmi?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Rədd et. Mövcud (customer, created) index-i baştakı sütun kimi customer = 7 üçün artıq işləyir. Yeni index saxlamaq üçün 169 page və hər INSERT-də əlavə yazı gətirir, ehtiyacı olan heç bir plan üçün."
          />
          <Quiz
            filename="predict.js"
            question="Hansı ORDER BY (customer, created)-i sıra ilə oxuyub 5-dən sonra dayana bilər?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="ORDER BY customer, created index-in öz sırasıdır, ona görə ilk beş entry cavabdır. Tək ORDER BY created belə deyil: tarixlər hər customer-in run-ında yenidən başlayır, ona görə Postgres bütün cədvəli oxuyub sıralayır, burada parallel."
          />
        </div>
      </Section>
    </Article>
  )
}
