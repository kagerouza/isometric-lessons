import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Generics: type parameters". Technical terms (generic, type parameter,
 * slot, any, argument, return type, call, error, infer…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'T boş slot-dur',
    caption: '<T> type parameter elan edir: hələ içində type olmayan slot. Parametr də, return type da eyni slot-a işarə edir.',
  },
  {
    title: 'Body yalnız T-ni tanıyır',
    caption: 'items[0]-ın type-ı T-dir. Body bir dəfə, bütün T-lər üçün birdən yoxlanır, ona görə yalnız T nə olursa olsun işləyən şeyləri edə bilər.',
  },
  {
    title: 'first<number> slot-u doldurur',
    caption: 'Bu call slot-a number yazır. Yalnız bu call üçün items number[], return type isə number olur.',
  },
  {
    title: 'number çıxır',
    caption: 'Type slot-dan return-ə axır, ona görə n number-dır. Yolda heç nə itmədi.',
  },
  {
    title: 'Eyni funksiya, yeni doldurma',
    caption: 'Hər call təzə slot alır. first<string> onu string ilə doldurur, ona görə s string-dir. Bir funksiya, hər call üçün fərqli dəqiq type.',
  },
  {
    title: 'Argument-dən infer olunur',
    caption: 'Bu dəfə <…> yoxdur. TypeScript argument-dən boolean[]-i oxuyur, onu T[] ilə tutuşdurur və slot-u özü doldurur: b boolean-dır.',
  },
  {
    title: 'Dəqiq type-ın faydası',
    caption: 'n öz type-ını saxladı, ona görə tsc bilir ki, n number-dır və toUpperCase-i yoxdur. Səhv kod işləməmişdən tutulur.',
  },
  {
    title: 'Slot əvəzinə any',
    caption: 'firstAny any[] alır və any qaytarır. Slot yoxdur, ona görə girənlə çıxan arasında heç bir əlaqə yoxdur.',
  },
  {
    title: 'number girir, any çıxır',
    caption: 'number[] verdik, amma return type sabitdir: any. lost any-dir və number unudulub.',
  },
  {
    title: 'Error yoxdur, amma səhvdir',
    caption: 'lost.toUpperCase() 9-cu sətirdəki eyni səhvdir, amma any yoxlamaları söndürür. tsc susur; call runtime-da exception atır.',
  },
  {
    title: 'Doldurulmuş slot sözdür',
    caption: "first<number> T-ni argument-ə baxmamışdan sabitləyir. Sonra items number[] olmalıdır və 'a' string-i uyğun gəlmir.",
  },
]

export const legend = ['bu sətir', 'məlum type', 'slot doldurulub', 'error', 'boş / any']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>Type parameter</Term> funksiyanın signature-ındakı slot-dur. <Code>{'<T>'}</Code> yazmaq slot-u elan edir;
          <Code>T</Code>-ni parametrdə və return type-da işlətmək ikisini də ona bağlayır. Hər call slot-u bir konkret type
          ilə doldurur: ya sənin yazdığınla (<Code>{'first<number>'}</Code>), ya da TypeScript-in argument-lərdən oxuduğu
          ilə. Parametrdən nə girirsə, return-dən dəqiq o çıxır.
        </p>
        <KeyList>
          <KeyItem swatch="bg-muted" name="Elan">
            <Code>{'function first<T>(items: T[]): T'}</Code>: bir slot, ona işarə edən iki yer.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Call">
            slot-u yalnız həmin call üçün doldurur. Növbəti call yenə boş slot ilə başlayır.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Nəticə">
            slot-un içindəki type yerinə qoyulmuş return type: <Code>number</Code>, <Code>string</Code>,{' '}
            <Code>boolean</Code>.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Type parameter <…> içində elan olunur və parametrlərdə, return type-da və body-də görünür.',
            'Hər call-un öz T-si var. Call-lar doldurmanı nə paylaşır, nə yadda saxlayır.',
            'Açıq type argument (first<number>) T-ni əvvəlcə sabitləyir; argument-lər sonra ona qarşı yoxlanır.',
            'Type argument yoxdursa, TypeScript argument type-larını parametr type-ları ilə tutuşduraraq T-ni infer edir.',
            'Body-də T əvvəlcədən məlum deyil, ona görə yalnız hər T üçün düzgün olan əməliyyatlara icazə var.',
            'any slot deyil: hər şeyi qəbul edir və yoxlanılmamış nəsə qaytarır, ona görə input ilə output arasındakı əlaqə itir.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Bir dəfə işlənən type parameter artıqdır">
            <Code>{'function log<T>(x: T): void'}</Code> <Code>T</Code>-ni yalnız bir dəfə işlədir, ona görə heç nəyi
            bağlamır. Əvəzinə <Code>x: unknown</Code> yaz. Slot iki yeri bir-birinə bağlayanda mənalıdır.
          </Trap>
          <Trap title="any yayılır">
            <Code>firstAny</Code> <Code>any</Code> qaytarır, ona görə <Code>lost</Code> da <Code>any</Code>-dir, ondan
            hesablanan hər şey də. Sərhəddəki bir <Code>any</Code> checker-i ondan sonrakı hər yerdə söndürür.
          </Trap>
          <Trap title="Boş array slot-u never ilə doldurur">
            <Code>last([])</Code>-da type oxumaq üçün element yoxdur, ona görə <Code>T</Code> <Code>never</Code> olur.
            Array boş başlayırsa, type argument ver: <Code>{'last<string>([])'}</Code>.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="Obyektin içində slot: w-nin type-ı nədir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="42 T-ni number ilə doldurur (literal genişlənir, çünki T yalnız qaytarılan obyektin içində görünür). Infer olunan return type { value: T }-dir, ona görə w { value: number }-dır."
          />
          <Quiz
            question="Infer etməyə heç nə yoxdur: x-in type-ı nədir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Boş array literal T üçün heç bir candidate vermir, ona görə T never olur. T | undefined return type-ı never | undefined olur, bu da sadəcə undefined-dır."
          />
          <Quiz
            question="İki növ element: k-nın type-ı nədir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="[1, 'a'] array literal-ı özü (string | number)[]-dir. Onu T[] ilə tutuşdurmaq slot-u string | number ilə doldurur, return type da ona uyğun gəlir."
          />
        </div>
      </Section>
    </Article>
  )
}
