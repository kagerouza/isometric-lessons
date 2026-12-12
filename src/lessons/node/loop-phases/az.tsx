import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Event loop phases". Technical terms (event loop, phase, timer, callback,
 * main thread, threadpool, handle, socket, I/O, poll, check…) stay in English, as do code and scene labels.
 */

export const steps: StepCopy = [
  {
    title: 'Əvvəl script işləyir',
    caption:
      'Node event loop başlamazdan əvvəl bütün faylı main thread-də işlədir. Hələ heç bir phase yanmır: script bitənə qədər queue-dakı heç nə işləyə bilməz.',
  },
  {
    title: 'setTimeout timer qeyd edir',
    caption:
      'Callback timers phase-ində gözləyir. 0 gecikmə 1 ms olur və callback yalnız loop növbəti dəfə timers-ə çatanda işləyə bilər.',
  },
  {
    title: 'readFile libuv-yə gedir',
    caption:
      'fs.readFile işi libuv-yə verir, o da faylı öz threadpool-unda oxuyur. Main thread davam edir. Bitmiş oxuma poll phase-ində geri qayıdacaq.',
  },
  {
    title: 'Son sətir işləyir',
    caption: 'Adi sinxron kod, ona görə main done birinci çap olunur. Sonra script bitir və main thread boşalır.',
  },
  {
    title: 'Phase: timers',
    caption:
      'Loop ilk dövrəsinə timers-dən başlayır. 1 ms-dən çox keçib, ona görə timeout 1-in vaxtı çatıb: main thread-ə keçir və işləyir.',
  },
  {
    title: 'Phase: poll I/O gözləyir',
    caption:
      'pending bir neçə təxirə salınmış sistem error-u saxlayır, burada boşdur. poll-da başqa heç nəyin vaxtı çatmayıb, ona görə loop dayanıb OS-in bitmiş I/O xəbərini gözləyir.',
  },
  {
    title: 'Phase: poll oxuma callback-ini işlədir',
    caption: 'Oxuma bitir. libuv nəticəni geri verir və poll readFile callback-ini main thread-də işlədir.',
  },
  {
    title: 'I/O-nun içindən timer',
    caption:
      'Callback timeout 2-ni timers-ə qoyur. Loop bu dövrədə timers-i artıq keçib, ona görə o, loop yenidən dövrə vurana qədər gözləməlidir.',
  },
  {
    title: 'setImmediate check callback-i qeyd edir',
    caption: 'setImmediate həmişə check phase-inə düşür, check isə poll-dan dərhal sonra gəlir.',
  },
  {
    title: 'Socket açılır',
    caption: 'net.connect TCP handle yaradır: libuv-nin bizim üçün izlədiyi resurs. O, main thread-ə yox, libuv-yə və OS-ə aiddir.',
  },
  {
    title: 'destroy() close callback-i qoyur',
    caption:
      'destroy() libuv-dən handle-ı bağlamağı istəyir. Handle bağlananda libuv xəbər verir və close event-ini emit edən həmin callback close phase-ində işləyir.',
  },
  {
    title: 'Phase: check, immediate qalib gəlir',
    caption:
      'readFile callback-i qayıdır və poll bitir. Sonra timers yox, check gəlir, ona görə immediate timeout 2-dən əvvəl işləyir. I/O callback-inin içində bu ardıcıllıq heç vaxt dəyişmir.',
  },
  {
    title: 'Phase: close',
    caption: 'Close callback-ləri dövrənin sonunda işləyir. Socket close emit edir və closed çap olunur.',
  },
  {
    title: 'Phase: yenə timers',
    caption:
      'Loop dövrəni tamamlayıb timers-ə qayıdır. timeout 2-nin gecikməsi 1 ms idi, amma bütöv bir dövrə gözlədi: poll, check, close, sonra timers.',
  },
  {
    title: 'Heç nə qalmadı: Node çıxır',
    caption:
      'Nə timer var, nə açıq handle, nə də davam edən I/O. Loop-un gözləyəcəyi heç nə yoxdur, ona görə process çıxır. Ardıcıllıq: main done, timeout 1, file read, immediate, closed, timeout 2.',
  },
]

export const legend = ['main thread-də işləyir', 'phase-də gözləyir', 'libuv / OS işi']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Node-un <Term>event loop</Term>-u libuv-nin loop-udur. O, dövrələrlə fırlanır və hər dövrə eyni phase-lərə
          eyni ardıcıllıqla baş çəkir. Hər phase-in öz callback queue-su var. Loop phase-ə çatanda orada hazır olan
          callback-ləri bir-bir main thread-də işlədir, sonra irəli keçir. Yəni "hansı əvvəl işləyir?" sualı əslində
          belədir: "hər callback hansı phase-dədir və loop indi haradadır?"
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="Main thread">
            JavaScript-ini bir dəfəyə bir callback olmaqla işlədir. Script-in loop başlamazdan əvvəl ilk burada işləyir.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Phase-lər">
            <Code>timers</Code> (vaxtı çatmış <Code>setTimeout</Code> və <Code>setInterval</Code> callback-ləri),{' '}
            <Code>pending</Code> (əvvəlki dövrədən təxirə salınmış bir neçə sistem callback-i, məsələn bəzi TCP
            error-ları), <Code>poll</Code> (I/O callback-ləri: fayllar, socket-lər), <Code>check</Code> (
            <Code>setImmediate</Code>) və <Code>close</Code> (close callback-ləri, məsələn destroy olunmuş socket-in).
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="libuv və OS">
            gözləməni onlar edir. Fayl işi libuv-nin threadpool-unda gedir; socket-ləri kernel izləyir. İş bitəndə
            onun callback-i uyğun phase-in queue-suna düşür.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar, ardıcıllıqla">
        <Rules
          items={[
            'Main script loop ilk dövrəsinə başlamazdan əvvəl sona qədər işləyir.',
            <>
              Hər dövrə <Code>timers</Code> → <Code>pending</Code> → <Code>poll</Code> → <Code>check</Code> →{' '}
              <Code>close</Code> ardıcıllığı ilə gedir, həmişə belə.
            </>,
            <>
              <Code>timers</Code> yalnız gecikməsi keçmiş timer-ləri işlədir. <Code>setTimeout(fn, 0)</Code> 1 ms
              deməkdir.
            </>,
            <>
              <Code>poll</Code> bitmiş I/O callback-lərini işlədir. Queue-da immediate yoxdursa və heç bir timer-in vaxtı
              çatmayıbsa, loop növbəti timer-ə qədər burada I/O gözləyir.
            </>,
            <>
              <Code>check</Code> <Code>poll</Code>-dan dərhal sonra gəlir, ona görə I/O callback-indən qoyulan immediate
              həmin callback-də qoyulan timer-i həmişə qabaqlayır.
            </>,
            'Timer, açıq handle və ya I/O request qalmayanda loop dayanır və process çıxır.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Main module-da setTimeout(0) və setImmediate">
            Main script-dən çağırılanda onların ardıcıllığı yarışdır. Loop <Code>timers</Code>-ə çatanda ən azı 1 ms
            keçibsə, timeout birinci işləyir; başlanğıc tez olubsa, loop <Code>timers</Code>-dən boş keçir və immediate
            qalib gəlir. Aşağıdakı birinci quiz-i 60 dəfə işlədəndə timeout 37 dəfə, immediate isə 23 dəfə birinci gəldi.
            I/O callback-inin içində yarış yoxdur.
          </Trap>
          <Trap title="Adlar tərsinədir">
            <Code>setImmediate</Code> <Code>check</Code> phase-ini gözləyir, <Code>process.nextTick</Code> isə loop
            heç yerindən tərpənməmiş işləyir. Heç bir ad etdiyi işi təsvir etmir; nextTick-in əslində harada durduğunu
            növbəti dərsdə gör.
          </Trap>
          <Trap title="Gecikmə minimumdur">
            Timer vaxtı çatdıqdan sonrakı ilk <Code>timers</Code> phase-ində işləyir. <Code>poll</Code>-dakı bir
            callback 200 ms işləsə, vaxtı çatmış hər timer 200 ms artıq gözləyir. Yuxarıda timeout 2 bütöv bir dövrə
            gözlədi.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="Main module-da: hansı birinci çap olunur?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Loop ilk dəfə timers-ə çatanda 1 ms keçib-keçmədiyindən asılıdır. Bu da process-in nə qədər tez başladığından asılıdır, ona görə ardıcıllıq işlətmədən işlətməyə dəyişir. Ardıcıllıq vacibdirsə, ikisini də I/O callback-inin içinə qoy və ya yalnız birini işlət."
          />
          <Quiz
            question="I/O callback-inin hər iki tərəfində immediate-lər: ardıcıllıq necədir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="D ilk dövrədə check-də, fayl oxunmamışdan çox əvvəl işləyir. readFile callback-ində (poll) B və C check-ə, A isə timers-ə düşür. Növbəti check gəlir, ona görə B, sonra C; A növbəti dövrənin timers phase-ini gözləyir."
          />
          <Quiz
            question="1 ms-lik və 0 ms-lik timer: ardıcıllıq necədir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Node 0 gecikməni 1 ms-ə çevirir. Onda hər iki timer-in gecikməsi və başlama vaxtı eyni olur, ona görə yaradıldıqları ardıcıllıqla işləyirlər."
          />
        </div>
      </Section>
    </Article>
  )
}
