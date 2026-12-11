import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "tsconfig strictness flags". Technical terms (tsconfig, strict, flag,
 * noImplicitAny, strictNullChecks, any, unknown, undefined, catch, runtime, error…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Loose mode: hər yerdə any',
    caption:
      'strict: false olanda type-ı olmayan parametr səssizcə any olur. msg ilə nə etsən type check-dən keçir, typo-lar da daxil.',
  },
  {
    title: 'Loose mode: undefined yoxdur',
    caption:
      'strictNullChecks olmadan undefined heç bir type-ın hissəsi deyil. Map.get number qaytardığını deyir, age.toFixed keçir və runtime-da çökür, çünki ann yoxdur.',
  },
  {
    title: 'Loose mode: e any-dir',
    caption: 'Tutulan dəyər any-dir, ona görə e.message icazəlidir, halbuki istənilən şey, hətta string də throw oluna bilər.',
  },
  {
    title: 'noImplicitAny',
    caption: 'noImplicitAny-ni yandır, sənin yazmadığın any error olur. msg-ə type annotation lazımdır.',
  },
  {
    title: 'strictNullChecks',
    caption:
      'İndi null və undefined ayrıca type-lardır. Map.get number | undefined qaytarır və yoxlamayana qədər onda toFixed çağırmaq error-dur.',
  },
  {
    title: 'strictPropertyInitialization',
    caption:
      'owner string kimi elan olunub, amma ona heç nə dəyər vermir, yəni yeni Account-da undefined olardı. Bu flag strictNullChecks tələb edir.',
  },
  {
    title: 'useUnknownInCatchVariables',
    caption: 'catch dəyişəni any yox, unknown olur. .message-i oxumazdan əvvəl onu daraltmalısan, məsələn instanceof Error ilə.',
  },
  {
    title: 'strict: true',
    caption:
      'Bir switch dördünü də yandırır, üstəlik strictFunctionTypes, strictBindCallApply, noImplicitThis, alwaysStrict və strictBuiltinIteratorReturn-ü. Burada error-lar eynidir: qalanları bu faylda heç nə tapmadı.',
  },
  {
    title: 'noUncheckedIndexedAccess',
    caption:
      "strict-in hissəsi deyil. Array və ya record-a index ilə müraciət indi undefined əlavə edir, çünki 5-ci index olmaya bilər. t string | undefined-dir.",
  },
  {
    title: 'exactOptionalPropertyTypes',
    caption:
      'Bu da strict-dən kənardır. debug?: boolean indi "yoxdur və ya boolean" deməkdir. debug: undefined-i açıq yazmaq artıq onu yazmamaqla eyni deyil.',
  },
]

export const legend = ['indi çevrilib / baxılır', 'flag yanılı', 'error göstərilir', 'sönülü / səssiz compile olunur']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Checker-in qaydaları sabit deyil. <Code>tsconfig.json</Code>-dakı hər <Term>flag</Term> bir növ şübhəli koda icazə
          verilib-verilmədiyini həll edir. Onlar sönülü olanda TypeScript boşluqları optimist təxminlərlə doldurur:
          çatışmayan type üçün <Code>any</Code>, heç yerdə <Code>undefined</Code> yox. <Code>strict</Code> ayrıca rejim
          deyil. O, flag-lar ailəsini yandıran qısayoldur və sonrakı versiyalarda əlavə olunan hər yeni strict flag
          avtomatik ona qoşulur.
        </p>
        <KeyList>
          <KeyItem swatch="bg-muted" name="Loose">
            kod compile olunur, bug-lar isə runtime-a köçür: olmayan key üçün <Code>age.toFixed</Code>.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="strict: true">
            noImplicitAny, strictNullChecks, strictFunctionTypes, strictBindCallApply, strictPropertyInitialization,
            noImplicitThis, useUnknownInCatchVariables, alwaysStrict, strictBuiltinIteratorReturn.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="strict-dən kənar">
            real xərci və real faydası olan könüllü flag-lar: noUncheckedIndexedAccess, exactOptionalPropertyTypes və
            lint-ə bənzər noImplicitReturns, noFallthroughCasesInSwitch, noImplicitOverride.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            <><Code>"strict": true</Code> bütün ailəni yandırır. Onlardan birini adı ilə açıq yazsan, o üstün gəlir, məsələn <Code>"noImplicitAny": false</Code>.</>,
            <>Ən vacibi <Term>strictNullChecks</Term>-dir: onsuz <Code>null</Code> və <Code>undefined</Code> hər type-a uyğun gəlir və heç vaxt göstərilmir.</>,
            <><Term>strictPropertyInitialization</Term> yalnız strictNullChecks ilə birlikdə işləyir.</>,
            <><Term>noUncheckedIndexedAccess</Term> <Code>arr[i]</Code> və <Code>record[key]</Code>-ə <Code>| undefined</Code> əlavə edir, amma heç vaxt sondan kənara çıxmayan <Code>for…of</Code> dövrlərinə yox.</>,
            <><Term>exactOptionalPropertyTypes</Term> "key yoxdur" ilə "key var, dəyəri undefined-dir"-i ayırır; bu, <Code>'debug' in opts</Code> və <Code>Object.keys</Code> üçün vacibdir.</>,
            <>Flag-lar yalnız nəyin göstərildiyini dəyişir. Emit olunan JavaScript hər halda eynidir.</>,
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Method-lar function property-lərdən daha yumşaq yoxlanılır">
            strictFunctionTypes parametrləri contravariant kimi yalnız funksiya type-lı property-lər üçün müqayisə edir.{' '}
            <Code>handle(x): void</Code> kimi yazılmış method hələ də bivariant yoxlanılır, ona görə yalnız string qəbul
            edən handler number da vəd edən slot-a sürüşüb keçir.
          </Trap>
          <Trap title="strict-i sonradan yandırmaq miqrasiyadır">
            Mövcud kod bazasında tək strictNullChecks minlərlə error göstərə bilər. Flag-ları bir-bir yandır və ya ikinci
            tsconfig ilə qovluq-qovluq get, <Code>strict</Code>-i bir commit-də çevirmə.
          </Trap>
          <Trap title="! qaçış yolu">
            <Code>owner!: string</Code> strictPropertyInitialization-ı susdurur, <Code>age!</Code> isə possibly-undefined
            error-unu. İkisi də compiler-in yoxlaya bilmədiyi vəddir; hər biri runtime <Code>undefined</Code>-ın geri
            qayıda biləcəyi yerdir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="strict yanılıdır, amma noImplicitAny yenidən söndürülüb. Nə göstərilir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Adı ilə yazılmış flag strict-dən üstün gəlir, ona görə s yenə səssizcə any-dir. strictNullChecks hələ yanılıdır, ona görə null number-a girə bilməz."
          />
          <Quiz
            question="noUncheckedIndexedAccess ilə hansı sətirlər error-dur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="for…of yalnız mövcud elementləri gəzir, ona görə w string-dir. words[0] və env.HOME index və ya key ilə axtarışdır, ona görə ikisi də | undefined alır, hətta array-də iki element olduğunu bilsən belə."
          />
          <Quiz
            question="Eyni funksiya, iki slot. strict altında hansı mənimsətmə alınmır?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Prop.on funksiya type-lı property-dir və contravariant yoxlanılır: yalnız string qəbul edən funksiya number da qəbul etməli olanın yerini tuta bilməz. Method.on isə method-dur, strictFunctionTypes onu qəsdən bivariant saxlayır, ona görə 7-ci sətir keçir."
          />
        </div>
      </Section>
    </Article>
  )
}
