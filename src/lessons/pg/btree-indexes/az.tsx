import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "B-tree indexes and EXPLAIN". Technical terms (index, B-tree, page, root, leaf, heap, plan,
 * scan, Filter, Index Cond, Buffers, planner, ctid…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: '100,000 row, index yoxdur',
    caption:
      'users cədvəli 100,000 row alır, page başına təxminən 185. ANALYZE statistika toplayır ki, planner şərtin neçə row-a uyğun gəldiyini təxmin edə bilsin.',
  },
  {
    title: 'Bir email tap',
    caption:
      'Index olmadan u77@a.io-nu tapmağın yeganə yolu sequential scan-dır: cədvəlin hər page-ini oxu və hər row-u şərtlə yoxla.',
  },
  {
    title: 'İlk plan-ı oxu',
    caption:
      'Seq Scan 1 row tapdı. Filter hər row-a tətbiq olunan yoxlamadır; Rows Removed by Filter: 99999 atılan işdir. Buffers: shared hit=541 541 page oxunduğunu göstərir.',
  },
  {
    title: 'CREATE INDEX B-tree qurur',
    caption:
      'Index hər email-i row-unun ctid-i ilə sıralanmış saxlayır. Leaf-lər entry-ləri saxlayır; hər inner page isə hansı child-a enmək lazım olduğunu seçmək üçün hər child-a bir key saxlayır.',
  },
  {
    title: 'Ağacdan aşağı en',
    caption:
      'İndi planner Index Scan seçir. O, root-u oxuyur, u77@a.io-nu saxlayan key aralığı ilə inner page-ə, oradan da entry olan leaf-ə keçir.',
  },
  {
    title: 'Sonra row-u götür',
    caption:
      'Leaf entry ctid-i verir, ona görə row-un özünü almaq üçün bir heap page oxunur. Cəmi dörd page: Buffers deyir ki, 3-ü oxunub gətirilməli idi, 1-i isə artıq cache-də idi.',
  },
  {
    title: 'Filter yox, Index Cond',
    caption:
      'Index Cond şərtin row-ları sonradan atmaq üçün yox, axtarmaq üçün işləndiyini bildirir. Index Searches: 1 root-dan leaf-ə bir gedişdir. Heç bir row atılmadı.',
  },
  {
    title: 'Üç səviyyə',
    caption:
      'bt_metap index-in meta page-ini oxuyur: root 2-ci səviyyədədir, yəni axtarış 3 index page oxuyur. Hər inner page yüzlərlə child-a işarə edir.',
  },
  {
    title: '541 yox, 4 page',
    caption:
      'Cədvəl 541 page-dir. Sequential scan hamısını oxudu; index scan 4-ünü. 1,000 dəfə çox row ilə ağac təxminən bir səviyyə böyüyür.',
  },
]

export const legend = [
  'axtarış yolundakı index page',
  'sakit index page',
  'tapılan entry və row',
  'boş yerə oxunan page',
  'oxunmayan heap page',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>B-tree index</Term> cədvəlin yanında ikinci, sıralanmış strukturdur: hər key öz row-unun ctid-i ilə leaf
          page-lərdə, üstündə isə hansı child-ın hansı key aralığını saxladığını deyən bir neçə səviyyə inner page.
          Key-i tapmaq hər səviyyədən bir page, sonra row olan heap page-i oxumaq deməkdir. Xərc ağacın hündürlüyü ilə,
          hündürlük isə row sayının loqarifmi ilə artır.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="Seq Scan">
            cədvəlin hər page-ini oxuyur və hər row-u <Code>Filter</Code> ilə yoxlayır. Kiçik cədvəllər və row-ların
            çoxunu istəyən sorğular üçün normaldır.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Index Scan">
            <Code>Index Cond</Code> ilə root → inner → leaf yolu ilə enir, sonra uyğun gələn hər row-u heap-dən götürür.
            Az row uyğun gələndə ucuzdur.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Buffers">
            toxunulan page-lər: <Code>hit</Code> Postgres-in cache-ində idi, <Code>read</Code> gətirilməli oldu. Onları
            plan-lar arasında müqayisə et; timing-lər kimi maşının yükündən asılı deyillər.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Plan-ı ən içəridəki node-dan çölə doğru oxu; hər node-un row-ları onun parent-ini qidalandırır.',
            'Filter row-ları oxuduqdan sonra atır; Index Cond isə qalanını oxumadan onları tapır.',
            'Rows Removed by Filter boşa gedən işdir: kiçik nəticənin yanında böyük rəqəm ilk düzəldilməli şeydir.',
            'Index yer tutur və hər INSERT-də, həmçinin index-li sütunların UPDATE-lərində yazı tələb edir. İşlətdiyin sorğular üçün index yarat.',
            'Primary key və ya UNIQUE constraint artıq B-tree index yaradır; eyni sütuna ikincisini əlavə etmə.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="ANALYZE-siz EXPLAIN təxmin edir">
            Adi EXPLAIN sorğunu işlətmədən plan-ı və təxminlərini göstərir. ANALYZE onu işlədir və əslində nə baş
            verdiyini əlavə edir: real row-lar, loop-lar və buffer-lər. O, yazıları da icra edir, ona görə UPDATE-i
            BEGIN … ROLLBACK içinə al.
          </Trap>
          <Trap title="Kiçik cədvəllər index-i keçir">
            Bir neçə page-lik cədvəldə sequential scan ağacdan enməkdən ucuzdur. 10 row-luq test bazasından plan
            production haqqında heç nə demir.
          </Trap>
          <Trap title="Soyuq və isti cache">
            Eyni sorğu ilk dəfə page-ləri oxuyur, növbəti dəfə isə hit edir. Onlardan yalnız birini yox, ümumi page sayını
            (hit + read) müqayisə et.
          </Trap>
          <Trap title="Console nə göstərir">
            PostgreSQL 18-in psql çıxışı; o, ANALYZE ilə default olaraq Buffers yazır. COSTS, TIMING və SUMMARY söndürülüb
            ki, hər run eyni plan-ı yazsın.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.sql"
            question="Primary key index-inin 1,000 row ilə neçə səviyyəsi var, 1,000,000 ilə isə?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Integer key kiçikdir, ona görə bir leaf yüzlərlə entry saxlayır: 1,000 row bir root altında bir neçə leaf tələb edir, 2 səviyyə. Min dəfə çox row cəmi bir səviyyə əlavə edir. Cədvəllər böyüdükcə index axtarışlarının tez qalmasının səbəbi budur."
          />
          <Quiz
            filename="predict.sql"
            question="users-in hər sütununu ehtiyat üçün index-ləyən migration-ı təsdiqləyərdinmi?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Dörd index cədvəlin özündən böyükdür və hər INSERT indi bir yox, beş struktura yazır. Rədd et: ölçdüyün sorğu üçün index əlavə et və plan-ın onu işlətdiyini yoxla."
          />
          <Quiz
            filename="predict.js"
            question="email üzərində index varsa, bu iki sorğudan hansına Sort lazımdır?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Index email-ləri artıq sıralı saxlayır, ona görə ORDER BY email LIMIT 3 ilk üç leaf entry-ni oxuyub dayanır. id üzrə heç nə sıralanmayıb, ona görə ikinci sorğu ən kiçik üçünü tapmaq üçün bütün cədvəli oxuyub sıralayır."
          />
        </div>
      </Section>
    </Article>
  )
}
