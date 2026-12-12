import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "When Postgres ignores your index". Technical terms (index, planner, plan, Seq Scan, Index
 * Scan, Index Cond, cast, wildcard, LIKE, statistics, ANALYZE, collation…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Üç index, 100,000 row',
    caption:
      'users email, id və active üzərində index-lər alır. Row-ların 99%-i active-dir. ANALYZE bunu qeyd edir, planner isə hər şərtin neçə row-a uyğun gəldiyini təxmin etmək üçün ondan istifadə edir.',
  },
  {
    title: 'Index işləyir',
    caption:
      "email = 'u77@a.io' index-li sütunun özünü sabitlə müqayisə edir. Planner sıralanmış email-lərdə onu axtara bilir: Index Cond ilə Index Scan.",
  },
  {
    title: 'Sütun üzərində funksiya',
    caption:
      'Index lower(email)-i yox, email-i saxlayır. u77@a.io-nun harada sıralandığını bilmək lower(email) dəyərlərinin harada sıralandığı barədə heç nə demir, ona görə hər row oxunur və kiçildilir: Seq Scan.',
  },
  {
    title: 'Öndəki wildcard',
    caption:
      'Sıralanmış index u77% kimi məlum prefix-i tapa bilir. % öndə olanda uyğunluq hər yerdə ola bilər, axtarmaq üçün aralıq qalmır. LIKE plan-larda ~~ kimi görünür.',
  },
  {
    title: 'Fərqli tip',
    caption:
      '77.0 numeric-dir, bigint = numeric isə sütunu cast etməklə həll olunur: (id)::numeric. Bu yenə sütun üzərində funksiyadır, ona görə id-dəki bigint index kömək edə bilmir.',
  },
  {
    title: 'Row-ların çoxu uyğun gəlir',
    caption:
      'active-dəki index işlənə bilərdi, amma 99,000 row uyğun gəlir. Onları index vasitəsilə götürmək demək olar hər page-ə təsadüfi sıra ilə baş çəkmək olardı; cədvəli sıra ilə oxumaq daha ucuzdur.',
  },
  {
    title: 'İfadəni index-lə',
    caption:
      'Expression index hər row üçün lower(email)-i saxlayır. Məhz həmin ifadəni işlədən sorğu indi Index Cond-unda lower(email) olan Index Scan alır.',
  },
  {
    title: 'Index nəyə cavab verə bilir',
    caption:
      'Şərt index-li ifadəni dəyişmədən və eyni tipdə dəyərlə qarşılaşdıranda, LIKE üçün məlum prefix ilə və az row-a uyğun gələndə index kömək edir.',
  },
]

export const legend = [
  'sorğunun şərti',
  'index işləndi, row tapıldı',
  'hər page oxundu (Seq Scan)',
  'işlənmədi',
  'index bu şərtə cavab verə bilmir',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          B-tree index dəqiq bir şeyin sıralanmış siyahısıdır: key-inin saxlanıldığı kimi dəyərləri. Planner onu yalnız
          şərt həmin siyahının aralığına çevrilə bilirsə işlədə bilər: <Term>key = value</Term>,{' '}
          <Term>key &lt; value</Term>, <Term>key LIKE 'prefix%'</Term>. Key-i əvvəlcə dəyişən və ya sırada sabit yeri
          olmayan hər şey axtarmağa heç nə qoymur. Hətta işlənə bilən index də <Term>planner</Term> sequential scan-ın
          daha ucuz olduğunu təxmin edəndə keçilir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="İşlənə bilməz">
            sütun üzərində funksiya və ya cast (<Code>lower(email)</Code>, <Code>date(at)</Code>,{' '}
            <Code>id::numeric</Code>), öndəki wildcard, cast tələb edən tip.
          </KeyItem>
          <KeyItem swatch="bg-neutral" name="İşlətməyə dəyməz">
            cədvəlin böyük hissəsinə uyğun gələn şərt. Planner ANALYZE-in topladığı statistikadan istifadə edərək təxmini
            xərcləri müqayisə edir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Həllər">
            şərti sütun tək qalacaq şəkildə yenidən yaz (<Code>date(at)</Code> əvəzinə aralıq), düzgün tipi ötür və ya
            sorğunun işlətdiyi dəqiq ifadə üzərində index yarat.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Index-li sütunu müqayisənin bir tərəfində tək saxla; hesablamaları və funksiyaları o biri tərəfə keçir.',
            'Sütunu öz tipindən olan dəyərlə müqayisə et; sütun tərəfindəki cast onun index-ini söndürür.',
            'LIKE index-i yalnız sabit prefix üçün işlədə bilir, həm də yalnız C collation və ya text_pattern_ops index ilə.',
            'Expression index yalnız tam eyni ifadəni işlədən sorğulara kömək edir.',
            'Seq Scan həmişə səhv deyil: index əlavə etməzdən əvvəl şərtin neçə row-a uyğun gəldiyini yoxla.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="ORM-lər cast əlavə edir">
            Yanlış tipdə göndərilən parametr, bigint sütun üçün numeric və ya uuid üçün text, sütuna cast qoya bilər.
            ORM-in əslində göndərdiyi SQL-in plan-ını yoxla.
          </Trap>
          <Trap title="timestamptz üzərində date() hətta index-lənə bilməz">
            timestamptz-i date-ə çevirmək session-un time zone-undan asılıdır, ona görə Postgres onun üzərində index-dən
            imtina edir. Əvəzinə sütun üzərində aralıq işlət: <Code>at &gt;= day and at &lt; day + 1</Code>.
          </Trap>
          <Trap title="Köhnə statistika">
            Planner statistikaya görə qərar verir. Böyük yükləmə və ya silmədən sonra ANALYZE işlət (autovacuum bunu gec-tez
            edir), yoxsa plan-lar artıq mövcud olmayan cədvəl üçün seçilir.
          </Trap>
          <Trap title="Console nə göstərir">
            PostgreSQL 18-in COSTS OFF ilə psql çıxışı, ona görə yalnız plan-ın forması yazılır. Baza C collation
            işlədir; başqa collation ilə LIKE nümunəsi eyni davranır.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bir günün event-lərini istəməyin iki yolu. Hansı at üzərindəki index-i işlədir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="date(at) müqayisədən əvvəl sütunu dəyişir, ona görə at-dakı index-də axtarmaq olmur. Aralıq at-ın özünü iki sabitlə müqayisə edir, bu da sıralanmış index-in bir hissəsidir. plan() plan-ın node adlarını yazır."
          />
          <Quiz
            filename="predict.js"
            question="Reviewer deyir ki, active-dəki index heç vaxt işlənmir və onu silməyi təklif edir. Təsdiqləyərdinmi?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Xeyr. active üçün o, Seq Scan-a uduzur, çünki row-ların 99%-i uyğun gəlir, amma qeyri-aktiv istifadəçilərin 1%-i index vasitəsilə tapılır. Silməzdən əvvəl nadir dəyərə görə filter edən sorğuları yoxla; partial index (where not active) daha da kiçik olardı."
          />
          <Quiz
            filename="predict.js"
            question="email və ya id: iki ayrı index bir OR şərtinə xidmət edə bilərmi?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Bəli. Hər Bitmap Index Scan öz uyğunluqlarını saxlayan page-ləri bitmap-də işarələyir, BitmapOr ikisini birləşdirir, Bitmap Heap Scan isə hər işarələnmiş page-i bir dəfə oxuyur."
          />
        </div>
      </Section>
    </Article>
  )
}
