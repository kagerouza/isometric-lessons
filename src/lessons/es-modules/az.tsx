import type { StepCopy } from '../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../components/Prose'
import { Quiz } from '../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for the ES modules lesson. Technical terms (module, import/export, live binding,
 * parse/link/evaluate, TDZ, top-level await…) stay in English, as do code and scene labels.
 */

export const steps: StepCopy = [
  {
    title: 'Construction: entry faylını parse et',
    caption:
      'node main.mjs main.mjs-i yükləyir və parse edir. Hələ heç nə işləmir. Parser yalnız import və export ifadələrini toplayır, onlar isə top level-da olmalıdır.',
  },
  {
    title: "Construction: import-ların ardınca get",
    caption:
      'Loader counter.mjs və logger.mjs-i yükləyib parse edir. logger da counter-i import edir, amma hər URL-ə bir module record düşür, ona görə graph-da dörd yox, üç node var.',
  },
  {
    title: 'Linking: slot-ları yarat',
    caption:
      'Instantiation counter-ə environment verir. inc function declaration-dır, ona görə artıq hazırdır. count isə let-dir: mövcuddur, amma öz sətri işləyənə qədər initialize olunmamış (TDZ-də) qalır.',
  },
  {
    title: "Linking: import-ları bağla",
    caption:
      "main-in və logger-in import-ları kopya deyil. Hər biri counter-in öz slot-una bağlanır, ona görə count harada oxunsa, həmin tək slot oxunur. Hələ də heç nə işləməyib.",
  },
  {
    title: 'Evaluation: ən dərindən başla',
    caption:
      "Evaluation depth-first, post-order gedir: module-un dependency-ləri onun öz gövdəsindən əvvəl, import sırası ilə işləyir. main-ə əvvəlcə counter lazımdır, ona görə ilk counter-in gövdəsi işləyir.",
  },
  {
    title: 'count TDZ-dən çıxır',
    caption: 'let count = 0 slot-u initialize edir. counter.mjs sona çatır və evaluated kimi işarələnir; bir daha heç vaxt işləməyəcək.',
  },
  {
    title: 'Sonra logger işləyir',
    caption:
      "main-in ikinci import-u logger-dir. Onun öz dependency-si olan counter artıq hazırdır, ona görə gövdəsi işləyir. inc() counter-in slot-unu 0-dan 1-ə dəyişir.",
  },
  {
    title: 'logger binding vasitəsilə oxuyur',
    caption: 'count-u oxumaq binding ilə counter-ə gedir və 1 tapır.',
  },
  {
    title: 'main sonda işləyir',
    caption:
      "main inc-i heç çağırmayıb, amma 1 görür. Onun count-u logger-in dəyişdiyi həmin slot-dur. CommonJS-də const { count } = require() isə dəyəri kopyalayardı.",
  },
  {
    title: 'Yenə inc()',
    caption: "inc counter-in kodunu işlədir və o, öz let-ini yenidən təyin edə bilər. Slot 2 olur.",
  },
  {
    title: 'Live binding',
    caption: 'Eyni import, yeni dəyər: main 2 görür. Import edənlər həmişə export edənin son təyinatını görür.',
  },
  {
    title: 'Import-lar read-only-dir',
    caption:
      "Live yazıla bilən demək deyil. Import-a dəyər təyin etmək, const-dakı kimi, TypeError atır. count-u yalnız counter-in öz kodu dəyişə bilər.",
  },
  {
    title: 'Hazırdır',
    caption:
      'Bütün graph-ı parse et, hər import-u öz export slot-una link et, sonra hər module-u bir dəfə, əvvəlcə dependency-ləri işlət. Import-lar export edənə məxsus slot-lara read-only baxışdır.',
  },
]

export const legend = ['işləyən / oxuyan', 'evaluated', 'export slot', 'TDZ / xəta', 'import binding']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          ES module graph-ı üç ayrı keçiddə yüklənir. <Term>Construction</Term> entry-dən çatıla bilən hər faylı yükləyir və
          parse edir, heç birini işlətmədən. <Term>Instantiation</Term> (linking) hər module-un top-level dəyişənlərini
          yaradır və hər import-u export edən module-un dəyişəninə yönəldir. <Term>Evaluation</Term> isə sonda hər module-un
          gövdəsini bir dəfə işlədir: əvvəlcə dependency-lər, sonra onlardan asılı olanlar.
        </p>
        <p className="mt-4">
          Əsas fakt import-un nə olduğudur: dəyərin kopyası yox, başqa module-da yaşayan dəyişənə read-only baxış. Ona görə
          də bu, <Term>live binding</Term> adlanır.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Export slot">
            export edən module-un öz dəyişəni. Ona yalnız həmin module-dakı kod dəyər təyin edə bilər.
          </KeyItem>
          <KeyItem swatch="bg-[#334155]" name="Import binding">
            import edən module-dakı ad; hər istifadədə birbaşa export slot-dan oxuyur.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="TDZ">
            <Code>let</Code>, <Code>const</Code> və ya <Code>class</Code> export-u linking-dən sonra mövcuddur, amma öz
            declaration-ı işləyənə qədər oxuna bilməz. Function declaration-lar link zamanı hazır olur.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Module record">
            hər resolve olunmuş URL üçün bir dənə. On yerdən import olunan module dəqiq bir dəfə parse, link olunur və
            işləyir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'import və export statikdir: top level-da dayanırlar, ona görə bütün graph hər hansı kod işləməmişdən əvvəl məlum olur.',
            'Evaluation depth-first, post-order gedir: module-un import-ları yazıldıqları sıra ilə əvvəl işləyir, sonra onun öz gövdəsi.',
            'Hər module gövdəsi, onu neçə module import etməsindən asılı olmayaraq, ən çox bir dəfə işləyir.',
            'Import-lar live-dır: həmişə export edənin cari dəyərini göstərir. Həm də read-only-dir: birinə dəyər təyin etmək TypeError atır.',
            'Top-level await olan module, gözlənilən promise settle olana qədər öz dependent-lərini (və yalnız onları) dayandırır.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Circular import TDZ ilə qarşılaşır">
            <Code>a.mjs</Code> <Code>b.mjs</Code>-i, <Code>b.mjs</Code> isə <Code>a.mjs</Code>-i import edirsə, graph
            ikisini də birinci qoya bilməz. <Code>a.mjs</Code>-i işlətmək əvvəlcə <Code>b</Code>-ni evaluate edir, halbuki
            a-nın <Code>const</Code> export-ları hələ initialize olunmayıb. b-nin top level-ında onlardan birini oxumaq
            ReferenceError atır; a-dan hoist olunmuş function declaration-ı çağırmaq isə işləyir.
          </Trap>
          <Trap title="Dəyişənin export default-u snapshot-dır">
            <Code>export default count</Code> bir dəfə hesablanan ifadənin dəyərini export edir. <Code>count</Code>-a
            sonrakı dəyişikliklər default import-da görünmür. <Code>{'export { count as default }'}</Code> isə live
            binding-i saxlayır.
          </Trap>
          <Trap title="Side effect sırası import sırasıdır">
            <Code>import './logger.mjs'</Code> heç nə import etmir, amma yenə də logger-in top-level kodunun nə vaxt
            işləyəcəyini müəyyən edir. İki module eyni global-ı dəyişirsə, hansının qalib gələcəyini import sətirlərinin sırası
            həll edir.
          </Trap>
          <Trap title="Top-level await dependent-ləri bloklayır, qonşuları yox">
            Module await edərkən onu import edən module-lar da gözləyir. Ondan asılı olmayan qonşu import-lar isə işləməyə
            davam edir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="Circular import: node a.mjs işlədəndə nə çap olunur?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="a b-ni import edir, ona görə əvvəlcə b-nin gövdəsi işləyir. hi function declaration-dır, link zamanı initialize olunur, ona görə çağırış işləyir. a isə sətri hələ işləməmiş const-dur: hələ TDZ-dədir. 'a sees' heç vaxt çap olunmur."
          />
          <Quiz
            question="Top-level await: sətirlər hansı sıra ilə çıxır? (node main.mjs işlət)"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="slow birinci import olunduğu üçün birinci başlayır. await onu dayandırır, amma fast slow-dan asılı deyil, ona görə bu arada fast işləyir. main hər ikisindən asılıdır, ona görə slow bitənə qədər gözləyir."
          />
          <Quiz
            question="Named və default: nə çap olunur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Named import dəyişənə live baxışdır, ona görə 1 göstərir. export default count ifadəni bir dəfə, count 0 olanda hesablayıb və həmin dəyəri ayrıca gizli slot-da saxlayıb."
          />
        </div>
      </Section>
    </Article>
  )
}
