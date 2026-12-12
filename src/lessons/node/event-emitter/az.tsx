import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "EventEmitter internals". Technical terms (EventEmitter, emit, listener,
 * event, array, call stack, wrapper, error, throw, try/catch, promise…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Emitter array-lərin map-idir',
    caption: 'new EventEmitter() _events-i hər event adını listener-lərinə bağlayan obyekt verir. Hələ heç nə qeydiyyatda deyil.',
  },
  {
    title: 'on sona əlavə edir',
    caption: "bus.on('job', …) funksiyanı 'job' siyahısının sonuna push edir. Heç nəyi çağırmır.",
  },
  {
    title: 'prependListener önə keçir',
    caption: 'prependListener P-ni önə qoyur. Array-dəki sıra çağırış sırasıdır, ona görə P A-dan əvvəl işləyəcək.',
  },
  {
    title: 'once wrapper saxlayır',
    caption: 'once O-nun özünü saxlamır. Özünü array-dən silib sonra O-nu çağıran kiçik wrapper saxlayır.',
  },
  {
    title: 'Qeydiyyat heç nə işlətmədi',
    caption: 'Üç listener saxlanıb və heç biri işləməyib. Əvvəl before emit çap olunur.',
  },
  {
    title: 'emit array-in kopyasını götürür',
    caption:
      "emit('job', 1) siyahını tapır və kopyasını götürür. Kopya üzərində dövr edir, ona görə bu emit zamanı əlavə və ya silinən listener-lər indi kimin çağırılacağını dəyişə bilməz.",
  },
  {
    title: 'P sinxron işləyir',
    caption: 'emit ilk listener-i birbaşa, eyni stack-də çağırır. Queue yox, tick yox: P emit davam etməzdən əvvəl çap olunur.',
  },
  {
    title: 'A işləyir',
    caption: 'Kopyada növbəti. Eyni stack, eyni emit çağırışı.',
  },
  {
    title: 'once özünü silir, sonra O-nu çağırır',
    caption: 'Wrapper əvvəl özünü canlı array-dən çıxarır, sonra O-nu çağırır. O job-u yenidən emit etsə belə, iki dəfə işləməyəcək.',
  },
  {
    title: 'emit zamanı əlavə olunan listener',
    caption: "O late-i qeydiyyata alır. O canlı array-ə düşür, amma emit O-da bitən kopyası üzərində dövr edir. late bu emit-də işləməyəcək.",
  },
  {
    title: 'emit qayıdır',
    caption: 'emit qayıtmazdan əvvəl hər listener bitib (true qaytarır: kimsə dinləyirdi). Yalnız indi after emit çap olunur.',
  },
  {
    title: 'İkinci emit',
    caption: 'Canlı array-in təzə kopyası: P, A, late. once wrapper-i yoxdur, late isə indi işləyir.',
  },
  {
    title: "Listener-siz 'error' throw edir",
    caption:
      "emit('error') xüsusidir. 'error' listener-i yoxdursa, emit verdiyin Error-u elə öz çağırışında throw edir. try-dan kənarda bu process-i çökdürür.",
  },
  {
    title: 'Sinxron tutuldu',
    caption: 'emit sinxron olduğu üçün onu əhatə edən adi try/catch throw-u görür. Son nəticə: listener-lər array sırası ilə, hər emit növbəti sətirdən əvvəl bitir.',
  },
]

export const legend = ['indi işləyir', 'bu emit-də növbədə', 'bu emit-də çağırılıb', 'qeydiyyatda, boş', 'throw olunan error']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          EventEmitter event adlarını funksiya array-lərinə bağlayan adi obyektdir. <Code>on</Code> push edir,{' '}
          <Code>prependListener</Code> unshift edir, <Code>off</Code> splice edir. <Term>emit</Term> isə for dövrüdür:
          array-i kopyala, hər funksiyanı arqumentlərlə çağır, qayıt. Heç nə queue-ya qoyulmur, heç nə event loop-u
          gözləmir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-muted" name="Canlı array">
            <Code>_events[name]</Code>. Listener-ləri əlavə etmək və silmək onu dəyişir. Tək listener-i çılpaq funksiya
            kimi saxlayır, array yalnız ikincidə yaranır.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="emit-in kopyası">
            emit başlayanda götürülən snapshot. Kim içindədirsə çağırılır, arada silinsə belə; arada əlavə olunan növbəti
            emit-i gözləyir.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="İndi işləyən listener">
            emit tərəfindən birbaşa, <Code>emit()</Code> sətrinlə eyni call stack-də çağırılır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'emit sinxrondur: emit-dən sonrakı sətir işləməzdən əvvəl hər listener bitir.',
            'Listener-lər array sırası ilə işləyir: əvvəl prepend olunanlar, sonra əlavə olunma sırası ilə.',
            'emit kopya üzərində dövr edir, ona görə emit zamanı listener əlavə etmək və ya silmək yalnız sonrakı emit-lərə təsir edir.',
            'once funksiyanı çağırmazdan əvvəl özünü silən wrapper saxlayır.',
            "'error' listener-i olmadan emit('error') error-u throw edir (Error olmayan dəyər üçün onu bükən ERR_UNHANDLED_ERROR).",
            'Event-in listener-i varsa emit true, yoxdursa false qaytarır.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Event-lər async deyil">
            Yavaş listener <Code>emit</Code>-i və ondan sonrakı hər şeyi bloklayır. Listener-də throw{' '}
            <Code>emit</Code>-dən çıxıb emitter-i çağırana qədər gedir, qalan listener-lər isə atlanır. İş gözləyə
            bilərsə, listener-in içində <Code>setImmediate</Code> istifadə et.
          </Trap>
          <Trap title="Tutulmayan 'error' process-i çökdürür">
            Stream-lər, socket-lər və server-lər <Code>'error'</Code> emit edən EventEmitter-lərdir. Listener-i unutsan,
            throw Node-un öz callback-inin içində baş verir, sənin heç bir try/catch-in ora çatmır.
          </Trap>
          <Trap title="Async listener-i heç kim await etmir">
            <Code>async</Code> listener emit-in görməzdən gəldiyi promise qaytarır. Rejection <Code>'error'</Code> event-i
            yox, unhandled rejection olur, əgər <Code>{'{ captureRejections: true }'}</Code> ilə açmasan.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="emit nə qaytarır?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Listener emit-in içində işləyir, ona görə çağırışı əhatə edən log sətri bitməzdən əvvəl çap olunur. emit listener tapanda true, heç kimin qeydiyyata almadığı event üçün false qaytarır."
          />
          <Quiz
            question="Listener emit zamanı növbətini silir. Nə çap olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Birinci emit off işləməzdən əvvəl götürülmüş kopya üzərində dövr edir, ona görə b yenə çağırılır. İkinci emit artıq b-ni saxlamayan yenilənmiş array-i kopyalayır."
          />
          <Quiz
            question="'error' üçün once listener, sonra iki error. Nə çap olunur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="once birinci error-u emal etməzdən əvvəl özünü silir. İkinci emit 'error' listener-i tapmır, ona görə verilən Error-u throw edir və try/catch onu sinxron görür."
          />
        </div>
      </Section>
    </Article>
  )
}
