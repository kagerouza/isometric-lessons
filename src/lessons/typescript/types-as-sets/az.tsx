import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Types are sets of values". Technical terms (type, set, subset, union,
 * intersection, literal, unknown, never, assignable, property, error…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Literal type tək dəyərdir',
    caption: "'a' type-ı tam bir üzvü olan set-dir: 'a' string-i. Döşəmədəki bütün digər dəyərlər onun xaricindədir.",
  },
  {
    title: 'Union set-ləri birləşdirir',
    caption: "'a' | 'b' | 'c' üç tək-dəyərli set-in union-udur: üç string-dən ibarət set. | sadəcə set birləşməsi deməkdir, başqa heç nə.",
  },
  {
    title: "'a' A-dadır",
    caption: "Mənimsətmə bir sual verir: bu dəyər hədəf set-in üzvüdürmü? 'a' üzvdür, ona görə sətir compile olunur.",
  },
  {
    title: "'b' isə yox",
    caption: "'b' tamamilə normal string-dir, amma A set-ində deyil. Error hər iki set-in adını çəkir.",
  },
  {
    title: 'Assignability subset deməkdir',
    caption:
      'İndi mənbə dəyər yox, type-dır. A ABC-yə uyğun gəlir, çünki A-nın icazə verdiyi hər dəyər ABC-də də var. Bütün qayda budur: mənbə ⊆ hədəf.',
  },
  {
    title: 'ABC string-ə sığır',
    caption: "string bütün string-lərin set-idir, burada 'hi' ilə göstərilib. ABC-nin üç üzvü də onun içindədir, ona görə daha geniş hədəf onları qəbul edir.",
  },
  {
    title: 'string ABC-yə sığmır',
    caption:
      "tsc s-in hansı string-i saxladığını bilmir. Yalnız bilir ki, string-də ABC-də olmayan 'hi' kimi dəyərlər var, deməli string subset deyil.",
  },
  {
    title: 'Object type da set-dir',
    caption: '{ name: string } string name-i olan bütün obyektlərin set-idir. bob-da var, ada-da da var. Əlavə property-lər obyekti set-dən çıxarmır.',
  },
  {
    title: '& hər ikisi deməkdir',
    caption:
      'Named & Aged intersection-dur: hər iki set-də olan obyektlər, yəni həm name, həm age lazımdır. Tələb çox, dəyər az. Yalnız ada uyğun gəlir.',
  },
  {
    title: 'ada Person-dadır',
    caption: 'Object literal-da hər iki property var, ona görə o, kəsişmədə oturur. tsc type-ı Named & Aged kimi göstərir.',
  },
  {
    title: 'bob yalnız Named-dədir',
    caption: 'bob Named-dədir, amma Aged-də deyil, ona görə intersection-dan kənardadır. Error çatışmayan yarıya işarə edir: age.',
  },
  {
    title: 'Literal-ların intersection-u',
    caption: "Literal union-larında & yalnız hər iki tərəfin ortaq üzvlərini saxlayır. ABC & ('b' | 'z') sadəcə 'b'-dir, ona görə 'c' rədd olunur.",
  },
  {
    title: 'Kəsişmə yoxdur: never',
    caption: 'Heç bir dəyər eyni anda həm string, həm number ola bilməz. Intersection boş set-dir və TypeScript onu never adlandırır. Hətta 42 də sığmır.',
  },
  {
    title: 'unknown hər şeyi saxlayır',
    caption: 'unknown ən üst set-dir: hər dəyər onun üzvüdür, ona görə ona istənilən şeyi mənimsətmək olar. ada heç bir yoxlamasız daxil olur.',
  },
  {
    title: 'never heç nə saxlamır',
    caption: 'never ən alt set-dir: üzvü yoxdur, ona görə heç bir dəyər sığmır. unknown onlardan istənilən biri ola bilər, deməli unknown ⊄ never.',
  },
]

export const legend = ['yoxlanılan set', 'set-in içində', 'mənimsədilib, sığır', 'kənarda: error', 'set-də deyil']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Type <Term>dəyərlər set-idir</Term>. <Code>'a'</Code> bir string saxlayan set-dir; <Code>string</Code> bütün
          string-ləri saxlayır; <Code>{'{ name: string }'}</Code> string <Code>name</Code>-i olan bütün obyektləri saxlayır.{' '}
          <Code>const x: T = e</Code> yazanda checker bir sual verir: <Code>e</Code>-nin ola biləcəyi hər dəyər{' '}
          <Code>T</Code>-nin də içindədirmi? Bu <Term>assignability</Term>-dir və sadəcə subset münasibətidir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="| union-dur">
            iki set-dən hər hansı birində olan dəyər. Üzv çoxdur, deməli daha geniş type: çox qəbul edir, az vəd edir.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="& intersection-dur">
            hər iki set-də olan dəyər. Object type-lar üçün hər iki formaya uyğun gəlmək deməkdir, ona görə set kiçilir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="unknown və never">
            ən üst və ən alt: unknown hər dəyəri saxlayır, never heç birini.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            "S-in hər dəyəri həm də T-nin dəyəridirsə, S T-yə assignable-dır (S ⊆ T).",
            'Literal type tək dəyərli set-dir; literal-ların union-u məhz həmin dəyərlərin set-idir.',
            'Object type-lar açıq set-lərdir: { name: string } əlavə property-si olan obyektləri də saxlayır.',
            'Obyektlərdə A & B hər iki property dəstini tələb edir; kəsişməyən primitiv-lərdə (string & number) never olur.',
            'Hər şey unknown-a assignable-dır; never hər şeyə assignable-dır, never-in özünə isə never-dən başqa heç nə.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Obyektlərin intersection-u property əlavə edir, silmir">
            <Code>A & B</Code>-ni “ortaq property-lər” kimi oxumaq asandır. Əslində tərsidir: dəyərlərin set-i kiçilir,
            ona görə hər dəyər daha çox şey daşımalıdır. <Code>A & B</Code>-də A-nın və B-nin bütün property-lərini
            istifadə edə bilərsən.
          </Trap>
          <Trap title="Geniş üzv dar olanları udur">
            <Code>'x' | string</Code> sadəcə <Code>string</Code>-dir: <Code>'x'</Code> artıq onun içindədir. Literal
            hover mətnindən və autocomplete-dən yox olur.
          </Trap>
          <Trap title="Ziddiyyətli property-lər never yaradır">
            <Code>{"{ k: 'a' } & { k: 'b' }"}</Code> <Code>k</Code>-nın eyni anda həm <Code>'a'</Code>, həm{' '}
            <Code>'b'</Code> olmasını tələb edir. Heç bir dəyər bunu bacarmır, ona görə bütün type <Code>never</Code>-ə
            çevrilir və error səhvin edildiyi yerdən çox uzaqda çıxır.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="Udulma və ziddiyyət: t və k nədir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="'x' artıq string-in üzvüdür, ona görə union heç nə əlavə etmir: T string-dir. K-da isə k property-si eyni anda həm 'a', həm 'b' olmalıdır. Bu iki set-in intersection-u boşdur, ona görə K never-dir."
          />
          <Quiz
            question="Union, yoxsa intersection: hansı sətirdə error var?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="A | B iki set-dən hər hansı birinin dəyərini qəbul edir və { a: 1 } A-dadır. A & B yalnız hər iki set-də olan dəyərləri qəbul edir, ona görə obyektdə b də olmalıdır."
          />
          <Quiz
            question="Üst və alt: hansı sətirdə error var?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="never boş set-dir, boş set isə hər set-in subset-idir, ona görə never qaytaran çağırış number-a sığır. unknown tam tərsidir: istənilən dəyər ola bilər, ona görə onu daraltmayana qədər özündən dar heç bir hədəfə sığmır."
          />
        </div>
      </Section>
    </Article>
  )
}
