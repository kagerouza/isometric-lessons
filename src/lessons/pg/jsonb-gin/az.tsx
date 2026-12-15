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
 * Azerbaijani copy for "JSONB and GIN indexes". Technical terms (jsonb, GIN, index, B-tree, operator class,
 * containment, expression, plan, row, page, column, constraint…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'jsonb kimi event-lər',
    caption:
      '20 000 event, hər biri type və user olan bir JSON sənədi. Yüzdən biri refund-dır. jsonb_path_ops ilə GIN index bütün body sütununu əhatə edir.',
  },
  {
    title: '@> GIN index-ini işlədir',
    caption:
      'body @> \'{"type": "refund"}\' soruşur: sənəd bu parçanı ehtiva edirmi? Plan events_gin üzərində Bitmap Index Scan-dır, sonra yalnız uyğun gələn 200 row götürülür.',
  },
  {
    title: 'GIN nə saxlayır',
    caption:
      'GIN inverted index-dir: hər sənəddəki hər path və dəyər üçün (type = refund, user = 42) onu ehtiva edən row-ların siyahısını saxlayır. Containment hər parçanı axtarır və siyahıları kəsişdirir.',
  },
  {
    title: '->> onu işlədə bilmir',
    caption:
      'body ->> \'type\' = \'refund\' sənin üçün eyni mənanı verir, amma planner üçün hər row-da hesablanan text dəyərdir. GIN həmin text-i yox, containment-i index-ləyir, ona görə Postgres 20 000 row-un hamısını oxuyur və 19 800-ü atır.',
  },
  {
    title: 'Expression-u index-lə',
    caption:
      'Dəqiq (body ->> \'type\') expression-u üzərində B-tree həmin text-i sıralı saxlayır. Ondan sonra ANALYZE et ki, planner yalnız sütun üçün yox, expression üçün də statistika alsın.',
  },
  {
    title: 'İndi ->> row-ları tapır',
    caption:
      'Eyni ->> sorğusu events_type ilə Index Scan olur, 200 row, heç nə atılmır. Bu yalnız həmin bir expression üçün işləyir: ->> \'user\' üçün ayrıca index lazımdır.',
  },
  {
    title: 'JSON-un öz tipləri var',
    caption:
      'Bir sənədə bax: user 42-dir, JSON number, çünki jsonb_build_object int aldı. JSON-da string, boolean və null da var, jsonb isə fərqi saxlayır.',
  },
  {
    title: '42 "42" deyil',
    caption:
      'Containment JSON dəyərlərini tipləri ilə müqayisə edir. 42 number-i 20 event-ə uyğun gəlir; "42" string-i heç birinə. User id-ləri string kimi göndərən tətbiq səssizcə heç nə tapmır.',
  },
  {
    title: '->> tipi gizlədir',
    caption:
      '->> hər dəyəri text-ə çevirir, ona görə 42 number-i də, "42" string-i də \'42\' olur və ikisi də uyğun gəlir. Rahatdır, ta ki row-larının yarısı bir tipi, yarısı digərini saxlayana qədər.',
  },
]

export const legend = [
  'sorğu / oxunan index',
  'yerində duran page, sənəd və index-lər',
  'ucuz plan / götürülən uyğun row-lar',
  'hər row oxunur / səhv cavab',
  'plan-ın işlədə bilmədiyi index',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>jsonb</Term> JSON sənədini key-lərdən və tipli dəyərlərdən ibarət binary ağaca parse edib saxlayır. Onun
          üzərindəki <Term>GIN</Term> index inverted index-dir: hər sənədi parçalara ayırır və hər parça üçün onu ehtiva
          edən row-ların siyahısını saxlayır. Bu, “hansı sənədlər bunu ehtiva edir?” sualına tez cavab verir, containment
          operatoru <Code>@&gt;</Code> da məhz bunu soruşur. <Code>-&gt;&gt;</Code>-un çıxardığı text-i isə saxlamır, ona
          görə həmin text üzrə müqayisəyə expression üzərində ayrıca B-tree index lazımdır, necə ki{' '}
          <LessonLink course="pg" slug="index-ignored">
            Postgres index-ini nə vaxt görməzdən gəlir
          </LessonLink>{' '}
          dərsində.
        </p>
        <KeyList>
          <KeyItem swatch="bg-micro" name="@> və GIN">
            <Code>body @&gt; '{'{'}"type": "refund"{'}'}'</Code> GIN index-i işlədir. Default operator class,{' '}
            <Code>jsonb_ops</Code>, key operatorlarını da dəstəkləyir: <Code>?</Code>, <Code>?|</Code> və{' '}
            <Code>?&amp;</Code>; <Code>jsonb_path_ops</Code> isə yalnız containment-i (və jsonpath uyğunluqlarını)
            dəstəkləyir və buna görə daha kiçik və sürətlidir.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="->> və expression B-tree">
            <Code>(body -&gt;&gt; 'type')</Code> hər row-da hesablanan text dəyərdir. Məhz həmin expression-u index-lə,
            ANALYZE et və sorğunu eyni expression ilə yaz.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="JSON içində tiplər">
            JSON-da number, string, boolean və null var. <Code>@&gt;</Code> tipi də müqayisə edir, ona görə{' '}
            <Code>42</Code> heç vaxt <Code>"42"</Code>-yə uyğun gəlmir; <Code>-&gt;&gt;</Code> isə ikisini də{' '}
            <Code>'42'</Code> text-inə çevirir və fərqi gizlədir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'GIN index-in kömək etməsini istəyirsənsə, jsonb-ni @> ilə sorğula; plan-ın index-in adını çəkdiyini EXPLAIN ilə yoxla.',
            'Yalnız @> işlədirsənsə jsonb_path_ops seç; key-ləri ? ilə də yoxlayırsansa default jsonb_ops-u saxla.',
            '->> müqayisələri, sıralama və ya aralıqlar üçün dəqiq expression üzərində B-tree yarat və sonra ANALYZE et.',
            'Hər sahənin JSON tipini bir dəfə qərara al (number-lər number kimi) və data daxil olan yerdə yoxla.',
            'Hər row-da olan, üzərində süzdüyün, join etdiyin, sıraladığın və ya topladığın, yaxud constraint tələb edən sahə real sütuna aiddir.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Real sütun nə vaxt daha yaxşıdır">
            Sütunun hər insert-də yoxlanan bir tipi, NOT NULL və CHECK constraint-ləri, foreign key-ləri və planner-in
            işlətdiyi sütun statistikası var. jsonb içindəki key-də bunların heç biri yoxdur: database istənilən tipdə
            istənilən dəyəri qəbul edir. jsonb-ni forması həqiqətən dəyişən data üçün saxla, məsələn event payload-ları və
            ya kənar servislərin webhook-ları, güvəndiyin sahələri isə sütunlara çıxar.
          </Trap>
          <Trap title="GIN yazılara baha başa gəlir">
            GIN index hər sənədin hər key və dəyəri üçün entry əlavə edir, ona görə insert və update-lər daha çox iş görür
            və index böyük ola bilər. Yalnız sorğuladığını index-lə və ya bir sahə üçün expression index işlət.
          </Trap>
          <Trap title="Expression-lar üzrə statistika">
            Expression index yaranıb ANALYZE işləyənə qədər planner <Code>body -&gt;&gt; 'type'</Code>-un dəyərləri
            haqqında heç nə bilmir. O vaxta qədər təxmin edir və plan-ı bu təxmin seçir (bax:{' '}
            <LessonLink course="pg" slug="reading-plans">
              EXPLAIN ANALYZE-i oxumaq
            </LessonLink>
            ).
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə psql ilə təzə PostgreSQL 18 database-ində, tuples-only çıxışla işləyir. Cədvəlin 187 page-i var və 200
            refund hamısına səpələnib (Heap Blocks: exact=187): burada index-lər page-ləri yox, 19 800 row-u oxuyub
            yoxlamağı qənaət edir. Səhnə altı page çəkir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.sql"
            question="20 000 event-dən 40-ında coupon key-i var. GIN index jsonb_path_ops işlədir. body ? 'coupon' necə işləyir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="jsonb_path_ops çılpaq key-ləri yox, path-ləri dəyərlərlə birgə index-ləyir, ona görə key-exists operatoru ?-ə cavab verə bilmir. Sorğu 40 row tapmaq üçün 20 000 row-un hamısını oxuyur. Default operator class ilə, using gin (body), eyni sorğu Bitmap Index Scan olur."
          />
          <Quiz
            filename="predict.sql"
            question="Üç client amount-u hərə öz cür göndərir, PR isə bu gəlir hesabatını əlavə edir. Bunu təsdiqləyərdinmi? Nə çap edir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Təsdiqləmə. int-ə cast 12.5-də alınmır, yəni bir client-in dəyəri bütün hesabatı sındırır; “15” string-i isə problemsiz cast olunardı. jsonb üçünü də qəbul etdi, çünki yalnız JSON-un düzgün olduğunu yoxlayır. Real sütun, amount numeric not null, pis dəyərləri insert zamanı rədd edərdi və hesabat sadə sum(amount) olardı."
          />
          <Quiz
            filename="predict.sql"
            question="Hər containment sorğusu hansı id-ləri qaytarır?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Array digər array-in bütün elementlərini saxlayanda onu ehtiva edir, ona görə id 1 tags [“sale”]-ə uyğun gəlir; id 3-ün tags-i array yox, “sale” string-idir, ona görə uyğun gəlmir. Number-lərdə jsonb dəyərləri müqayisə edir: 42.0 42-yə bərabərdir, ona görə id 1 və 2 uyğun gəlir. id 3-dəki “42” string-i isə yox."
          />
        </div>
      </Section>
    </Article>
  )
}
