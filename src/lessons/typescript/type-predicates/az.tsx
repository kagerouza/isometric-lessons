import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Type predicates and assertion functions". Technical terms (type predicate,
 * assertion function, narrowing, union, unknown, runtime, branch, overload, error…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'İki növ pet',
    caption: 'Pet ya Fish-dir, ya Bird. Onların ortaq property-si yoxdur, ona görə switch etmək üçün kind field-i də yoxdur.',
  },
  {
    title: 'Predicate return type',
    caption:
      'boolean əvəzinə a is Fish deyir: bu true qaytaranda argument Fish-dir. Runtime-da yenə də boolean qaytarır.',
  },
  {
    title: 'tsc gövdəyə inanır',
    caption:
      "Gövdə sadəcə boolean qaytarmalıdır. tsc 'swim' in a-nın həqiqətən Fish-i sübut etdiyini yoxlamır. Burada edir, amma bu sənin vədindir, tsc-nin yox.",
  },
  {
    title: 'True branch: a Fish-dir',
    caption: 'Predicate-i şərtdə çağırmaq typeof kimi daraldır. if-in içində a Fish-dir və swim() icazəlidir.',
  },
  {
    title: 'Else branch: a Bird-dür',
    caption: 'False branch union-dan Fish-i çıxarır, Bird qalır. Predicate hər iki tərəfə daraldır.',
  },
  {
    title: 'filter iddianı saxlayır',
    caption:
      'Array filter-in predicate-lər üçün overload-u var: birini ötür, nəticə onun sübut etdiyi ilə type-lanır. fish Pet[] yox, Fish[]-dir.',
  },
  {
    title: 'Assertion function',
    caption:
      'asserts v is string deməkdir: bu çağırış ümumiyyətlə qayıdırsa, v string-dir. Digər nəticə throw-dur, ona görə çağırışdan sonrakı kod başqa heç nə görmür.',
  },
  {
    title: 'input unknown-dur',
    caption: "Annotation qalib gəlir: input-da 'hi' var, amma type-ı unknown-dur, yəni bütün dəyərlərin set-i. Hələ onda heç bir method çağırmaq olmaz.",
  },
  {
    title: 'Assertion-u çağır',
    caption: 'Burada if yoxdur. Çağırış sadə statement-dir və bu sətirdə input hələ də unknown-dur.',
  },
  {
    title: 'Ondan sonra: string',
    caption: 'Çağırışdan sonrakı hər sətir daralır, sanki blokun qalanı if-in içindədir. toUpperCase() type check-dən keçir.',
  },
  {
    title: 'Yalan deyən predicate',
    caption: 'isText v-nin string olduğunu deyir, amma hər şey üçün true qaytarır. tsc bunu qəbul edir: gövdə boolean qaytarır və yoxladığı yalnız budur.',
  },
  {
    title: 'tsc ona inanır',
    caption: 'n-də 42 var, amma if-in içində tsc n-i string-ə daraldır, çünki predicate belə dedi. Faylın heç yerində error yoxdur.',
  },
  {
    title: 'İşə sal: düzgün olan',
    caption: "Type-lar silinir və JavaScript işləyir. Assertion 'hi' üçün keçir, ona görə 22-ci sətir HI çap edir.",
  },
  {
    title: 'İşə sal: yalan',
    caption:
      'isText(42) true qaytarır, branch işləyir və number-larda toUpperCase yoxdur. Predicate sənin özünün yazdığın runtime check-dir; o yalan deyirsə, type-lar da yalan deyir.',
  },
]

export const legend = ['predicate-in iddiası', 'bu sətirdə type-da', 'təsdiqlənib, təhlükəsiz', 'crash: iddia yalan idi', 'bu yolda çıxarılıb']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Code>typeof</Code> kimi daxili check-lər daraldır, çünki TypeScript onların nəyi sübut etdiyini bilir. Sənin
          funksiyaların isə onun üçün qapalı qutudur: <Code>boolean</Code> qaytaran funksiya heç nəyi daraltmır.{' '}
          <Term>Type predicate</Term> (<Code>v is T</Code>) və ya <Term>assertion function</Term> (
          <Code>asserts v is T</Code>) funksiyaya iddia bağlayır və checker funksiya harada çağırılırsa, həmin iddianı
          tətbiq edir. İddianın doğru olub-olmadığını isə heç vaxt yoxlamır.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="v is T">
            boolean qaytarır; true v-nin T olması deməkdir. if branch-ini T-yə, else branch-ini qalanlara daraldır.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="asserts v is T">
            yalnız v T-dirsə qayıdır, əks halda throw edir. Çağırışdan sonrakı hər sətri daraldır.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Tələ">
            gövdə yalnız boolean (və ya void) qaytarmağına görə yoxlanılır. Səhv predicate compile olunur və runtime-da,
            tərifindən çox uzaqda sınır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Predicate-dəki parametr adı funksiyanın parametrinə uyğun olmalıdır: (a: Pet): a is Fish.',
            'T parametrin type-ına assignable olmalıdır: daha dar bir şey iddia edə bilərsən, əlaqəsiz bir şey yox.',
            'if (isFish(a)) Fish-ə daraldır; else branch union-dan Fish çıxılmış hissəni alır.',
            'pred type predicate-dirsə, array.filter(pred) T[] qaytarır. TS 5.5-dən bəri x => x !== null kimi sadə arrow funksiyalar predicate kimi infer olunur.',
            'Assertion function açıq type annotation-u olan ad vasitəsilə çağırılmalıdır (function declaration və ya type-ı annotation olunmuş const).',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="filter(Boolean) daraltmır">
            <Code>Boolean</Code> predicate kimi elan olunmayıb, ona görə <Code>xs.filter(Boolean)</Code> element type-ında{' '}
            <Code>null</Code>-u saxlayır. Əvəzinə <Code>x =&gt; x !== null</Code> yaz, TypeScript 5.5+ predicate-i özü
            infer edir.
          </Trap>
          <Trap title="Predicate-in false branch-i də iddiadır">
            <Code>isFish</Code> bəzi balıqlar üçün (məsələn, <Code>swim</Code>-i optional olan) false qaytarsa, else branch
            onu yenə də <Code>Bird</Code> adlandırır. Predicate hər iki istiqamətdə dəqiq olmalıdır.
          </Trap>
          <Trap title="Arrow assertion function-lara annotation lazımdır">
            <Code>const assertStr = (v: unknown): asserts v is string =&gt; …</Code> düzgün görünür, amma onu çağırmaq
            TS2775 error-u verir. <Code>function</Code> declaration istifadə et və ya const-u function type-ı ilə
            annotation et.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="Infer olunan predicate-lər: a və b nədir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="TypeScript 5.5-dən bəri x => x !== null arrow-u x is number kimi infer olunur, ona görə filter predicate overload-unu seçir. Boolean isə boolean qaytaran adi funksiyadır, ona görə runtime nəticəsində null olmasa da, b-nin type-ında null qalır."
          />
          <Quiz
            question="İnkar olunmuş predicate: 7-ci və 9-cu sətirlərdə v nədir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="!isStr(v) məhz predicate false olanda true-dur, ona görə həmin branch-də string çıxarılır və v number-dır. O branch return edir, ona görə 9-cu sətir yalnız string görür."
          />
          <Quiz
            question="Arrow assertion: çağırış compile olunurmu?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Control flow analysis nəyisə infer etməzdən əvvəl çağırışın assertion olduğunu bilməlidir. O, yalnız elan olunmuş type-lara baxır, ona görə assert-ə açıq annotation lazımdır. function declaration-da bu, hazır var."
          />
        </div>
      </Section>
    </Article>
  )
}
