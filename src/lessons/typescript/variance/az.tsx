import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Variance". Technical terms (variance, covariant, contravariant, bivariant,
 * assignable, subtype, strictFunctionTypes, method, generic, runtime, error…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Dog Animal-ın subtype-ıdır',
    caption:
      'Hər Dog-un name-i var, ona görə Dog Animal gözlənilən hər yerə uyğun gəlir. Səhnədə supertype arxada, subtype öndədir; ox assignment-in hansı istiqamətdə işlədiyini göstərir.',
  },
  {
    title: 'Dog[] Animal[]-a uyğun gəlir',
    caption:
      'Array-lər element-in istiqamətini saxlayır: Dog → Animal, deməli Dog[] → Animal[]. Bu covariance-dir. tsc assignment-i səssizcə qəbul edir.',
  },
  {
    title: 'Onun içindən Cat push et',
    caption: 'animals və dogs eyni array-dir. Cat Animal-dır, ona görə animals.push(cat) type check-dən keçir. tsc yenə heç nə demir.',
  },
  {
    title: 'Deşik runtime-da görünür',
    caption:
      'dogs[1]-in type-ı Dog-dur, amma içində Cat var. bark() çağırışı throw edir. Array covariance qəsdən edilmiş unsoundness-dir: TypeScript bu halı rahatlığa dəyişir.',
  },
  {
    title: 'Funksiya type-ı',
    caption:
      'Handler<T> T qəbul edir. İndi istənilən Animal üçün handler-i yalnız Dog-ları tanıyan handler ilə müqayisə et. Hansı digərinin yerini tuta bilər?',
  },
  {
    title: 'Dog gözlənilən yerdə Animal handler',
    caption:
      'Handler<Dog> saxlayan kod ona yalnız Dog ötürəcək. onAnimal istənilən Animal-ı, Dog-lar da daxil, idarə edir, ona görə təhlükəsizdir. Ox aşağı baxır: parametrlər istiqaməti çevirir.',
  },
  {
    title: 'Əksi error-dur',
    caption:
      'Handler<Animal>-a Cat verilə bilər və onDog onun üzərində bark() çağırardı. strictFunctionTypes (strict-in hissəsi) altında tsc bunu rədd edir. Funksiya parametrləri contravariant-dır.',
  },
  {
    title: 'Method-lar bivariant-dır',
    caption:
      'treat method sintaksisi ilə elan olunub. Method parametrləri strictFunctionTypes-dan azaddır, ona görə Animal vəd edilən yerdə yalnız Dog qəbul edən treat qəbul olunur. Hər iki istiqamət keçir.',
  },
  {
    title: 'out T: Box yalnız verir',
    caption:
      'Box T verir və heç vaxt qəbul etmir. out annotation-u bunu deyir: Box T-yə görə covariant-dır. tsc bunu onsuz da infer edərdi; annotation onu sənədləşdirir və yoxlanılır.',
  },
  {
    title: 'Box<Dog> Box<Animal>-a uyğun gəlir',
    caption: 'Dog verən şey Animal da verir. Array-lərlə eyni istiqamət: ox yuxarı baxır.',
  },
  {
    title: 'in T: Sink çevirir',
    caption:
      'Sink T-ni yalnız function property vasitəsilə qəbul edir. in onu contravariant kimi işarələyir: istənilən Animal-ı qəbul edən Dog-ları da qəbul edər, deməli Sink<Animal> Sink<Dog>-a uyğun gəlir.',
  },
  {
    title: 'Səhv annotation',
    caption:
      'Bad out deyir, amma T yalnız parametr kimi görünür. tsc iddianı formaya qarşı yoxlayır və TS2636 verir. put-u method kimi yaz, error yox olacaq: method-lar bivariant-dır.',
  },
]

export const legend = ['indi yoxlanılır', 'elan olunmuş type', 'assignable', 'rədd edilir / sınır', 'bitib']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Bir faktdan başla: <Code>Dog</Code> <Code>Animal</Code>-a assignable-dır. <Term>Variance</Term> növbəti suala
          cavab verir: hər ikisini eyni generic-ə, <Code>G&lt;Dog&gt;</Code> və <Code>G&lt;Animal&gt;</Code>-a
          bükəndə, assignment indi hansı istiqamətdə gedir? Bu, <Code>G</Code>-nin öz <Code>T</Code>-si ilə nə etdiyindən
          asılıdır.
        </p>
        <KeyList>
          <KeyItem swatch="bg-micro" name="Covariant (out)">
            <Code>G</Code> <Code>T</Code>-ni yalnız verir: return dəyərləri, readonly field-lər. İstiqamət saxlanılır:{' '}
            <Code>G&lt;Dog&gt;</Code> → <Code>G&lt;Animal&gt;</Code>.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Contravariant (in)">
            <Code>G</Code> <Code>T</Code>-ni yalnız qəbul edir: funksiya parametrləri. İstiqamət çevrilir:{' '}
            <Code>G&lt;Animal&gt;</Code> → <Code>G&lt;Dog&gt;</Code>.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Invariant (in out)">
            <Code>T</Code> hər iki tərəfə gedir, getter və setter kimi. Heç bir istiqamət təhlükəsiz deyil, ona görə heç
            biri icazəli deyil.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Bivariant">
            hər iki istiqamət icazəlidir. Heç nə üçün sound deyil, amma TypeScript bunu method parametrləri üçün işlədir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Return type-lar və property oxunuşu covariant-dır: Dog qaytaran funksiya Animal qaytarana uyğun gəlir.',
            'strictFunctionTypes ilə (strict altında açıqdır) funksiya type-larının parametrləri contravariant-dır.',
            'Method sintaksisi ilə elan olunan parametrlər, m(x: T): void, strict altında da bivariant-dır. Property sintaksisi, m: (x: T) => void, ciddi yoxlanılır.',
            'Array-lər mutable olsalar da covariant-dır. tsc Dog[] → Animal[]-a icazə verir və daha geniş type vasitəsilə push tutulmur.',
            'TypeScript variance-i generic-in strukturundan ölçür. Type parametrindəki in, out və in out onu elan edir; tsc elanı yoxlayır (TS2636), sonra ona etibar edir.',
            'Hər çevrilmə sayılır: parametrin içindəki callback parametri iki dəfə çevrilir, ona görə sonda covariant olur.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Covariant array-lər unsound-dur">
            <Code>Dog[]</Code>-i <Code>Animal[]</Code> qəbul edib <Code>Cat</Code> push edən funksiyaya ötür, və sənin{' '}
            <Code>Dog[]</Code>-in içində pişik olacaq. Yalnız oxuyursansa <Code>readonly Animal[]</Code> qəbul et: o
            type-da <Code>push</Code> yoxdur, deşik bağlanır.
          </Trap>
          <Trap title="Method sintaksisi yoxlamanı söndürür">
            <Code>{'{ handle(x: Animal): void }'}</Code> yalnız Dog qəbul edən handler-i qəbul edir;{' '}
            <Code>{'{ handle: (x: Animal) => void }'}</Code> etmir. Callback-lərin yoxlanmasını istəyirsənsə, onları
            property kimi yaz. <Code>Array</Code> kimi lib type-ları covariant qalmaq üçün qəsdən method-lardan istifadə
            edir.
          </Trap>
          <Trap title="Annotation-lar cast deyil">
            <Code>T</Code>-ni parametr kimi işlədən type-da <Code>out</Code> override yox, error-dur. Annotation-ları
            niyyəti sənədləşdirmək və böyük generic type-ların yoxlanmasını sürətləndirmək üçün işlət, cavabı dəyişmək
            üçün yox.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="Method və property: hansı assignment error-dur?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Hər iki interface Animal qəbul edən handle təsvir edir. M onu method kimi elan edir, ona görə parametri bivariant-dır və yalnız Dog qəbul edən funksiya keçir. P funksiya type-lı property elan edir, strictFunctionTypes onu contravariant yoxlayır: fn-ə Cat verilə bilər."
          />
          <Quiz
            question="Getter və setter: hansı sətirlər error verir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="get Cell-i T-yə görə covariant, set isə contravariant edir. Birlikdə invariant olur: Cell<Dog> set-də uğursuz olur (yalnız Dog qəbul edərdi), Cell<Animal> isə get-də (Cat qaytara bilər)."
          />
          <Quiz
            question="Parametrin içində callback: hansı sətir error verir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="T özü parametr olan callback-in parametrindədir. İki çevrilmə bir-birini ləğv edir, ona görə Each covariant-dır: Each<Dog> Each<Animal>-a uyğun gəlir (o, yalnız Dog ötürür, Dog-lar isə Animal-dır), əksi isə yox."
          />
        </div>
      </Section>
    </Article>
  )
}
