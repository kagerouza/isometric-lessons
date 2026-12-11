import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Control-flow narrowing". Technical terms (type, union, narrowing,
 * control flow, branch, return, check, error, string, number, null…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'x union kimi başlayır',
    caption: 'Parametr istənilən string, istənilən number və ya null saxlaya bilər. Hər hansı check başqa cür deməyənə qədər x üçündən biri ola bilər.',
  },
  {
    title: 'Check: x === null',
    caption: 'TypeScript şərti oxuyur və soruşur: hansı üzvlər onu true edə bilər? Yalnız null.',
  },
  {
    title: 'if-in içində x null-dır',
    caption: 'True branch-də string və number çıxarılır. x-in üzərinə gəlsən, editor null göstərir.',
  },
  {
    title: 'Branch return edir',
    caption:
      'Bu if-dən keçən hər yol return ilə bitir. Deməli null aşağıdakı sətirlərə çata bilməz: TypeScript funksiyanın qalanı üçün null-u x-dən çıxarır.',
  },
  {
    title: '5-ci sətrə nə çatır',
    caption: 'x indi string | number-dır. typeof check eyni sualı yenidən verir: hansı üzvlər onu true edir?',
  },
  {
    title: 'İçəridə x string-dir',
    caption: "typeof x === 'string'-dən yalnız string keçir, ona görə burada x.toUpperCase() icazəlidir. number-da bu error olardı.",
  },
  {
    title: 'string də return edir',
    caption: 'Bu branch də həmişə return edir, ona görə string ondan sonrakı bütün sətirlərdən yox olur.',
  },
  {
    title: 'Yalnız number qalıb',
    caption: 'number üçün ayrıca check lazım olmadı: bura çata bilən yeganə üzv odur. x.toFixed(2) type check-dən keçir.',
  },
  {
    title: 'Bütün üzvlər idarə olunub',
    caption: 'Üç yolun hamısı string qaytarır, ona görə TypeScript annotation olmadan return type-ı string kimi infer edir. r string-dir.',
  },
  {
    title: 'Narrowing olmadan',
    caption: 'Eyni parametr, amma heç bir check yoxdur. x sona qədər string | number | null qalır.',
  },
  {
    title: 'İki error',
    caption: 'x.toFixed hər üzv üçün işləməlidir. null-un heç bir property-si yoxdur, string-in isə toFixed-i yoxdur. Tək number olsaydı, problem olmazdı.',
  },
]

export const legend = ['bu sətirdə x-in type-ında', 'check-ə uyğun gəlir', 'idarə olunub, return edib', 'error yaradır']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Dəyişənin bütün ömrü boyu tək bir type-ı olmur. TypeScript <Term>control flow analysis</Term> aparır: funksiyadan
          keçən hər yolu izləyir və hər sətirdə hələ ora çata bilən type-ların set-ini saxlayır. Check hər branch-də set-i
          daraldır; <Code>return</Code> və ya <Code>throw</Code> isə idarə etdiyi üzvləri ondan sonrakı hər yerdən çıxarır.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Elan olunmuş type">
            dəyişənin ola biləcəyi ən geniş hal: <Code>string | number | null</Code>.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Daraldılmış type">
            yuxarıdakı check-lərdən sonra konkret bir sətirdə nə olduğu. Editor-un hover-də göstərdiyi budur.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="İdarə olunub">
            return və ya throw ilə çıxan üzv. O, sonrakı sətirlərə çata bilmir, ona görə onların type-ından yox olur.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'typeof, instanceof, in, literal ilə === / !== və truthiness check-lərinin hamısı daraldır.',
            'True branch-də type yalnız check-dən keçə bilən üzvləri saxlayır; else branch qalanlarını saxlayır.',
            'Branch-i həmişə return və ya throw edən if-dən sonra idarə olunan üzvlər blokun qalanından çıxarılır.',
            'Property access və ya method çağırışı qalan hər üzv üçün düzgün olmalıdır. Bir üzv uyğun gəlmirsə, error-dur.',
            'Narrowing TypeScript-in compile time-da gördükləri ilə işləyir. Heç vaxt runtime check əlavə etmir.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Truthiness null-dan çoxunu atır">
            <Code>if (!s) return</Code> həm də <Code>''</Code>, <Code>0</Code> və <Code>NaN</Code>-ı tutur. Ondan sonrakı
            type <Code>string</Code> deyir, amma boş string erkən çıxışdan getdi. Boş dəyər düzgündürsə,{' '}
            <Code>s === undefined</Code> yaz.
          </Trap>
          <Trap title="Yenidən mənimsətmə callback-lərdə narrowing-i ləğv edir">
            TypeScript 5.4-dən bəri daraldılmış parametr və ya <Code>let</Code> son mənimsətmədən sonra yaradılan
            callback-in içində daraldılmış qalır. Funksiyada ona sonradan yenidən dəyər versən, callback elan olunmuş
            type-a qayıdır, çünki o, həmin mənimsətmədən sonra işləyə bilər.
          </Trap>
          <Trap title="typeof null 'object'-dir">
            <Code>typeof x === 'object'</Code> <Code>object</Code>-ə yox, <Code>object | null</Code>-a daraldır. null-u
            ayrıca yoxla.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="Truthiness: 5-ci sətirdə s nədir və size('') nə qaytarır?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="!s həm undefined, həm də boş string üçün true-dur, ona görə ikisi də erkən return-dən gedir. Ondan sonra TypeScript s-in string olduğunu bilir, amma '' ora heç çatmadı: size('') ''.length yox, 0-dır."
          />
          <Quiz
            question="Narrowing və callback-lər: hansı funksiyada error var?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="later-də x heç vaxt yenidən mənimsədilmir, ona görə callback işləyəndə check hələ də doğrudur. laterReassigned-də x = null callback yaradılandan sonra gəlir; timer ondan sonra işləyə bilər, ona görə callback-in içində x yenidən string | null olur."
          />
          <Quiz
            question="Bərabərlik hər iki tərəfi daraldır: a nədir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="a === b yalnız hər ikisi eyni növ dəyər saxlayanda true ola bilər. Onların ortaq yeganə type-ı string-dir, ona görə if-in içində həm a, həm b string-dir. else yolu TypeScript-ə heç nə demir, ona görə a string | number qalır."
          />
        </div>
      </Section>
    </Article>
  )
}
