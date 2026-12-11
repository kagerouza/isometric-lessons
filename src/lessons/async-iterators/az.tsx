import type { StepCopy } from '../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../components/Prose'
import { Quiz } from '../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for the async-iterators lesson. Technical terms (async iterator, async generator,
 * for await, promise, yield, microtask, timer…) stay in English, as do code and scene labels.
 */

export const steps: StepCopy = [
  {
    title: 'for await iterator alır',
    caption:
      'chunks() body-sindən heç nə işlətmədən async generator obyekti qaytarır. for await onun [Symbol.asyncIterator]()-unu çağırır və o, elə həmin obyekti qaytarır.',
  },
  {
    title: 'next() promise qaytarır',
    caption:
      'Loop next()-i çağırır. O, hələ { value, done } qaytara bilmir, ona görə pending promise qaytarır və generator-un body-sini dərhal başladır.',
  },
  {
    title: 'Generator sleep-i await edir',
    caption:
      'Body-nin içində await sleep(100) timer-i host-a verir və generator-u dayandırır. Loop da dayanıb, pending promise-i gözləyir.',
  },
  {
    title: 'Script davam edir',
    caption:
      "Hər iki async funksiya dayanıb, ona görə idarə script-ə qayıdır. 'loop started' hələ heç bir chunk yoxkən birinci çap olunur.",
  },
  {
    title: "t = 100: 'he' yield olunur",
    caption:
      "Timer işə düşür və generator davam edir. yield 'he' pending promise-i { value: 'he', done: false } ilə fulfil edir və generator-u yield-də dayandırır.",
  },
  {
    title: 'Loop-un body-si işləyir',
    caption: "for await microtask-da davam edir, value-nu c-yə açır və body-ni işlədir. 'got he at 100' çap olunur.",
  },
  {
    title: 'Növbəti dövr, next()',
    caption:
      'Body bitir, ona görə loop yenidən next()-i çağırır və təzə pending promise alır. Generator yield-dən sonra davam edir və yeni sleep başladır.',
  },
  {
    title: "t = 200: 'll' yield olunur",
    caption:
      "Daha 100 ms sonra timer işə düşür və 'll' ikinci promise-i fulfil edir. Mənbə heç vaxt istəniləndən bir addımdan çox irəli getmir.",
  },
  {
    title: "'got ll at 200'",
    caption: 'Loop c = ll ilə oyanır və onu çap edir. Hər dövr bir promise gözlədi; heç nə paralel işləmədi.',
  },
  {
    title: 'break return()-u çağırır',
    caption:
      'Loop-dan erkən çıxmaq for await-i iterator-da return()-u çağırmağa və onun promise-ini await etməyə məcbur edir. Generator yield-də, sanki return ifadəsinə çatıbmış kimi, davam edir.',
  },
  {
    title: 'finally işləyir',
    caption:
      "try-ın içindən return finally blokunu işlədir: 'cleanup' çap olunur. Generator bağlanır və return()-un promise-i done: true ilə fulfil olur.",
  },
  {
    title: 'Loop-dan sonra',
    caption: "Yalnız indi, cleanup bitəndən sonra, loop-dan sonrakı kod işləyir. 'after loop' çap olunur.",
  },
  {
    title: 'Hazırdır',
    caption:
      "'o!' heç vaxt yaradılmadı və üçüncü timer başlamadı. Async generator yalnız next() istəyəndə iş görür, break isə onu səliqə ilə bağlayır.",
  },
]

export const legend = ['işləyən', 'generator', 'settled promise', 'timer']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Adi iterator <Code>next()</Code>-ə dərhal <Code>{'{ value, done }'}</Code> ilə cavab verir.{' '}
          <Term>Async iterator</Term> isə həmin obyektin <em>promise</em>-i ilə cavab verir, ona görə producer
          lazım olduğu qədər vaxt sərf edə bilər. <Code>for await...of</Code> consumer tərəfidir: <Code>next()</Code>-i
          çağır, promise-i await et, body-ni işlət, təkrarla. Loop çəkmə (pull) prinsipi ilə işləyir: ondan
          istənilməyincə mənbə heç bir iş görmür.
        </p>
        <KeyList>
          <KeyItem swatch="bg-micro" name="Async generator">
            <Code>async function*</Code> həm <Code>await</Code>, həm də <Code>yield</Code> edə bilər. Onu çağırmaq{' '}
            <Code>next</Code>, <Code>return</Code>, <Code>throw</Code> və <Code>[Symbol.asyncIterator]</Code> olan obyekt
            qaytarır.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="next()-in promise-i">
            generator işləyərkən pending olur, sonra <Code>{'{ value, done }'}</Code> ilə fulfilled olur. O settle
            olmamışdan əvvəl edilən çağırışlar növbəyə qoyulur və sıra ilə cavablandırılır.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="for await">
            hər dəfə promise fulfil olanda microtask-da davam edir. <Code>break</Code>, <Code>return</Code> və ya throw
            olanda iterator-un <Code>return()</Code>-unu çağırır və onu gözləyir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            <>
              Obyektin <Code>[Symbol.asyncIterator]()</Code> metodu varsa və bu metod <Code>next()</Code>-i{' '}
              <Code>{'{ value, done }'}</Code>-un promise-ini qaytaran obyekt qaytarırsa, o obyekt async iterable-dır.
            </>,
            <>
              <Code>for await</Code> adi iterable-ları da qəbul edir. O, hər dəyəri sıra ilə await edir, ona görə
              promise-lərdən ibarət array settle olma sırası ilə yox, array sırası ilə oxunur.
            </>,
            'Async generator yalnız next() çağırışı ilə növbəti yield arasında işləyir. Qabaqcadan oxuma və buffer yoxdur.',
            'Loop-dan erkən çıxmaq return()-u çağırır, o da generator-u yield-də return kimi davam etdirir: finally blokları işləyir və loop onları gözləyir.',
            <>
              Reject olmuş <Code>next()</Code> promise-i (generator-da atılan error) loop-un içində throw olunur və onu{' '}
              <Code>for await</Code>-in ətrafındakı <Code>try/catch</Code> tutur.
            </>,
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Yavaş body mənbəni də yavaşladır">
            Loop çəkdiyi üçün body-nin içindəki <Code>await</Code> növbəti <Code>next()</Code>-i gecikdirir. Producer-in
            irəli getməsini istəyirsənsə, açıq şəkildə buffer et və ya işi loop-dan əvvəl başlat.
          </Trap>
          <Trap title="Promise-lərdən ibarət array üzərində for await">
            Promise-lər loop-dan əvvəl yaradılıb, ona görə artıq paralel işləyir. Loop yalnız onların oxunma sırasını
            idarə edir. Loop hələ əvvəlkini gözləyərkən sonrakı element reject olsa, həmin rejection-ın hələ handler-i
            yoxdur: loop-un ətrafında <Code>try/catch</Code> olsa belə, Node 20 unhandled rejection ilə dayanır.
          </Trap>
          <Trap title="return() await-i kəsə bilməz">
            Generator <Code>yield</Code>-də yox, <Code>await</Code>-də dayanıbsa, <Code>return()</Code> çağırışı o
            növbəti yield-ə çatana qədər növbədə qalır. Generator-un içindəki uzun gözləmələrin ləğv oluna bilməsi üçün
            signal lazımdır.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="Promise-lərdən ibarət array üzərində for await: hansı sıra ilə?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Array sync iterable-dır, ona görə for await hər elementi növbə ilə await edir. 'fast' birinci settle oldu, amma növbəsini gözləyir; 'plain' promise deyil və olduğu kimi istifadə olunur."
          />
          <Quiz
            question="Protokolu əl ilə idarə etmək: nə çap olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="next() həmişə promise qaytarır. İkinci çağırış birinci settle olmamışdan əvvəl edilir; generator onu növbəyə qoyur və birincidən sonra cavablandırır, o vaxta qədər isə body artıq bitib."
          />
          <Quiz
            question="Kim irəli gedir, producer, yoxsa consumer?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Heç biri. Generator hər yield-də loop-un body-si bitib yenidən next()-i çağırana qədər dayanır, ona görə yaratmaq və istifadə etmək ciddi şəkildə növbələşir."
          />
        </div>
      </Section>
    </Article>
  )
}
