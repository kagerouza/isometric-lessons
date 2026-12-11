import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "The infer keyword". Technical terms (infer, pattern, conditional type,
 * extends, branch, tuple, Promise, return type, union, never, overload…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Deşiyi olan pattern',
    caption:
      'Ret soruşur: F funksiyaya bənzəyirmi? Pattern-də return type-ın durduğu yerdə deşik var. infer R o deşiyə ad verir və true branch R-dən istifadə edə bilər.',
  },
  {
    title: '() => number ilə uyğunlaşdır',
    caption:
      'TypeScript input-u pattern-in qarşısına düzür. () (...args)-a uyğun gəlir, oxlar üst-üstə düşür, deşikdə isə number durur. R = number, deməli A number-dır.',
  },
  {
    title: 'İstənilən parametrlər, istənilən nəticə',
    caption: '(...args: any[]) istənilən parametr siyahısını qəbul edir, ona görə yalnız return type önəmlidir. Deşikdə indi boolean[] var.',
  },
  {
    title: 'Rekursiya edən pattern',
    caption:
      'Unwrap Promise<nəsə>-ni tutur və içini V kimi götürür. Uyğun gələndə özünü V üzərində çağırır; uyğun gəlməyəndə T-ni dəyişmədən qaytarır.',
  },
  {
    title: 'Xarici Promise-i soy',
    caption: 'Input uyğun gəlir. V xarici Promise-in içindəkini tutur: Promise<string>. True branch deyir: Unwrap-ı onun üzərində yenidən işlət.',
  },
  {
    title: 'Növbətini soy',
    caption: 'Eyni pattern, daha kiçik input. Promise<string> da uyğun gəlir, V string-dir və Unwrap bir dəfə də işləyir.',
  },
  {
    title: 'Uyğunluq yoxdur: false branch',
    caption: 'string Promise deyil. Pattern uyğun gəlmir, heç nə tutulmur və false branch T-nin özünü qaytarır. C string-dir.',
  },
  {
    title: 'Ümumiyyətlə Promise deyil',
    caption: 'number ilk cəhddə uyğun gəlmir, ona görə toxunulmamış qayıdır. Unwrap daxili Awaited-in kiçik versiyasıdır.',
  },
  {
    title: 'Tuple-lar üçün pattern-lər',
    caption: 'Head ən azı bir elementli tuple-ı tutur və birincini götürür. ...unknown[] qalanını, nə qədər uzun olsa da, udur.',
  },
  {
    title: '[1, 2, 3]-ün başı',
    caption: 'Birinci element deşiyə düşür: H = 1, literal type. 2 və 3 qalığa gedir və nəzərə alınmır.',
  },
  {
    title: 'Tail: qalanını infer et',
    caption: 'Tail deşiyi rest mövqeyinə köçürür. unknown birinci elementi götürür, ...infer R isə ondan sonrakı hər şeyi tuple kimi tutur: [2, 3].',
  },
  {
    title: 'Boş tuple uyğun gəlmir',
    caption: '[]-in birinci elementi yoxdur, ona görə [infer H, ...unknown[]] uyğun gələ bilməz. H təyin olunmur və Head false branch-inə düşür: never.',
  },
  {
    title: 'Funksiya deyil',
    caption: 'string-in call signature-u yoxdur, ona görə funksiya pattern-i uyğun gəlmir və Ret never verir. infer yalnız bütün pattern uyğun gələndə tutur.',
  },
]

export const legend = ['hələ hesablanır', 'pattern-də', 'uyğun gəldi / nəticə', 'uyğun gəlmədi', 'çatılmadı']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Code>infer</Code> conditional type-ın <Code>extends</Code>-ini <Term>pattern match</Term>-ə çevirir.
          Gözlədiyin formanı yazırsan və maraqlı hissənin olduğu yerdə adlı deşik, <Code>infer X</Code>, buraxırsan.
          Input formaya uyğun gəlsə, TypeScript deşiyi orada duran şeylə doldurur və onu true branch-ə verir. Uyğun
          gəlməsə, <Code>X</Code> yoxdur və false branch-i alırsan.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Pattern">
            deşikləri olan istənilən type: funksiya type-ı, <Code>Promise&lt;infer V&gt;</Code>, tuple, object type,
            template literal.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Tutulan hissə">
            input-un deşikdə duran parçası. O, yalnız true branch-də görünür.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Uyğunsuzluq">
            input uyğun gəlmir. Heç nə tutulmur; cavabı false branch həll edir, çox vaxt <Code>never</Code> və ya{' '}
            <Code>T</Code>-nin özü.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'infer yalnız conditional type-ın extends hissəsində ola bilər.',
            'Tutulan hissə yalnız true branch-də əlçatandır.',
            'Rekursiya işləyir: qatları soymaq üçün eyni alias-ı tutulan hissə üzərində çağır, Unwrap iç-içə Promise-lərlə etdiyi kimi.',
            'Tuple pattern-ində ...infer R qalanı tuple kimi tutur; ...unknown[] istənilən sayda elementə uyğun gəlir və onlara məhəl qoymur.',
            'Eyni ad bir neçə covariant mövqedə infer olunursa, namizədlər union-a birləşir: { a: infer U; b: infer U } string | number verir.',
            'Adi distribution qaydaları qüvvədədir: soldakı çılpaq type parameter union-lar üzərində yenə paylanır.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Array-lər tuple deyil">
            <Code>string[]</Code> boş ola bilər, ona görə ən azı bir element tələb edən{' '}
            <Code>[infer H, ...unknown[]]</Code>-ə uyğun gəlmir. First&lt;string[]&gt; false branch-ə gedir.
          </Trap>
          <Trap title="Hər dəfə bir qat">
            <Code>T extends Promise&lt;infer V&gt; ? V : T</Code> yalnız bir Promise soyur. İç-içə promise-lər üçün
            rekursiya et və ya daxili <Code>Awaited</Code>-dən istifadə et.
          </Trap>
          <Trap title="Overload-lardan yalnız sonuncu qalır">
            Bir neçə overload-u olan funksiyadan infer edəndə sonuncu signature götürülür. Overload olunmuş funksiyanın
            ReturnType-ı sənin çağırdığın olmaya bilər.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="Tuple, yoxsa array: R1 və R2 nədir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="[string, number]-in birinci elementi var, ona görə H string-i tutur. string[]-in zəmanətli birinci elementi yoxdur: o, [] ola bilər, pattern isə bunu rədd edir. Ona görə bütün array type-ı uyğun gəlmir və 'none' alır."
          />
          <Quiz
            question="Eyni ad iki dəfə: R nədir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="U həm a-dan, həm b-dən infer olunur. Hər ikisi covariant mövqedir (property type-ları), ona görə TypeScript namizədləri union-a birləşdirir: string | number. Parametr mövqelərində isə onları intersect edərdi."
          />
          <Quiz
            question="Bir addım, yoxsa sona qədər: R1 və R2 nədir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Once xarici Promise-i tutur və içini qaytarır, o isə hələ də Promise-dir. Awaited dəyər thenable olmayana qədər rekursiya edir, ona görə number-a çatır."
          />
        </div>
      </Section>
    </Article>
  )
}
