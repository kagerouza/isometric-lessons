import type { StepCopy } from '../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../components/Prose'
import { Quiz } from '../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for the generators lesson. Technical terms (generator, iterator, iterable,
 * yield, next(), frame, call stack…) stay in English, as do code and scene labels.
 */

export const steps: StepCopy = [
  {
    title: 'counter() çağırışı heç nə işlətmir',
    caption:
      'Generator funksiyası dərhal generator obyekti qaytarır. Gövdənin heç bir hissəsi işləməyib: frame 2-ci sətirdən əvvəl park olunub.',
  },
  {
    title: 'it.next() onu davam etdirir',
    caption: "next() generator-un frame-ini stack-ə qaytarır və onu növbəti yield-ə qədər işlədir. 'start' çap olunur.",
  },
  {
    title: 'yield 1 dayandırır',
    caption:
      'yield 1-i çölə verir və frame-i lokal dəyişənləri və mövqeyi ilə birlikdə stack-dən götürür. next() { value: 1, done: false } qaytarır.',
  },
  {
    title: 'it.next(21) içəri dəyər göndərir',
    caption: 'next()-ə verilən arqument generator-un dayandığı yield ifadəsinin nəticəsi olur.',
  },
  {
    title: 'İfadənin ortasından davam edir',
    caption: "Frame const x = yield 1-in içindən davam edir, ona görə x = 21. 'got 21' çap olunur.",
  },
  {
    title: 'yield x * 2 yenə dayandırır',
    caption: 'Yeni yield, yeni pauza. Bu dəfə çölə 42 çıxır.',
  },
  {
    title: 'return onu bitirir',
    caption:
      "Üçüncü next() 5-ci sətirdən davam edib return-a çatır. 'done' done: true ilə çıxır və generator birdəfəlik bağlanır.",
  },
  {
    title: 'Bağlı generator-da next()',
    caption: 'Heç nə işləmir. Bitmiş generator hər next()-ə { value: undefined, done: true } ilə cavab verir.',
  },
  {
    title: 'Hazırdır',
    caption:
      'Generator dayandırıb davam etdirə biləcəyin funksiyadır. for...of, spread və destructuring onu done true olana qədər next() çağıraraq idarə edir.',
  },
]

export const legend = ['işləyən', 'dayanmış frame', 'next() nəticəsi', 'içəri göndərilən dəyər']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Adi çağırış sona qədər işləyir və onun frame-i atılır. <Term>Generator</Term> isə frame-ini saxlayır:{' '}
          <Code>yield</Code> onu stack-dən götürür, <Code>next()</Code> isə dayandığı yerə dəqiq geri qoyur. Dəyərlər hər
          iki istiqamətdə hərəkət edir: çölə <Code>yield</Code> ilə, içəri <Code>next()</Code>-in arqumenti ilə.
        </p>
        <KeyList>
          <KeyItem swatch="bg-micro" name="Generator obyekti">
            həm iterator-dur (<Code>next</Code>-i var), həm də iterable (özünü qaytaran <Code>[Symbol.iterator]</Code>-u
            var), ona görə for...of onu qəbul edir.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Iterator nəticəsi">
            hər <Code>next()</Code> <Code>{'{ value, done }'}</Code> qaytarır. <Code>done: true</Code> dayan deməkdir.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="İdarəetmə metodları">
            <Code>return(v)</Code> onu vaxtından əvvəl bitirir (<Code>finally</Code> bloklarını işlədərək);{' '}
            <Code>throw(e)</Code> dayanmış yield-də xəta atır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Generator funksiyasını çağırmaq onun gövdəsindən heç nə işlətmir; dayanmış generator obyekti qaytarır.',
            'next() növbəti yield-ə (done: false) və ya sona/return-a (done: true) qədər işləyir.',
            'next(v)-yə verilən dəyər davam etdirdiyi yield-in nəticəsi olur. Birinci next()-in dəyəri qəbul edəcək yield-i yoxdur.',
            'for...of, spread və destructuring return dəyərinə baxmır: done true olan kimi dayanırlar.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Generator-lar birdəfəlikdir">
            Bitən generator elə bitmiş qalır. Eyni generator obyektini iki dəfə spread etsən, ikinci dəfə boş array alarsan;
            yenisi üçün funksiyanı yenidən çağır.
          </Trap>
          <Trap title="break return()-u çağırır">
            for...of-dan vaxtından əvvəl çıxmaq (break, return, throw) generator-un <Code>return()</Code>-unu çağırır,
            ona görə onun <Code>finally</Code> blokları işləyir. Bu, generator-ları təmizlik işi üçün yaxşı edir.
          </Trap>
          <Trap title="Əsas məsələ lazy olmasıdır">
            Soruşulana qədər heç nə hesablanmır. Sonsuz generator problem deyil, təki nəsə dəyər çəkməyi dayandırsın,
            məsələn aşağıdakı <Code>take</Code> kimi.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="Lazy və sonsuz: nə çap olunur?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="naturals heç vaxt bitmir, amma take üç dəyərdən sonra çəkməyi dayandırır. Hər ədəd yalnız spread onu istəyəndə yaranır."
          />
          <Quiz
            question="Təmizlik: sətirlər hansı ardıcıllıqla çıxır?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="break birinci generator-da return()-u çağırır və finally işləyir. Spread ikincisini axıra qədər boşaldır, sonda finally işləyir, sonra array çap olunur."
          />
          <Quiz
            question="return dəyəri hara gedir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Spread done: true-da dayanır və qaytarılan 'b'-ni atır. Onu görməyin yeganə yolu next()-i özün çağırmaqdır."
          />
        </div>
      </Section>
    </Article>
  )
}
