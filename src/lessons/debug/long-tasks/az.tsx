import type { StepCopy } from '../../../components/LessonPlayer'
import {
  Article,
  Code,
  KeyItem,
  KeyList,
  Rules,
  Section,
  Term,
  Trap,
  Traps,
  LessonLink,
} from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Long tasks". Technical terms (main thread, task, long task, PerformanceObserver, timer,
 * microtask, await, promise, worker, frame, profile…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Brauzerdən long task-ları bildirməsini istə',
    caption:
      '"longtask" üçün PerformanceObserver main thread-i 50 ms-dən çox məşğul saxlayan hər task üçün bir entry alır. Nümunə onları long-da toplayır.',
  },
  {
    title: 'Click gəlir',
    caption:
      'measure istifadəçinin click-ini əvəz edən sıfır gecikməli timer planlaşdırır. Onun handler-inə, hər click, düymə basışı və frame kimi, main thread lazımdır.',
  },
  {
    title: 'work(300) main thread-i tutur',
    caption:
      'Job 300 ms dövr edən bir funksiya çağırışıdır. Bu tək task-dır və o qayıdana qədər başqa heç nə işləyə bilmir: nə click, nə render.',
  },
  {
    title: 'Brauzer bir long task bildirir',
    caption:
      'Task bitəndə observer ~300 ms-lik bir entry alır: 50 ms-i keçən hissəni yox, bütün task-ı. Entry yavaş funksiyanı yox, task-ı göstərir.',
  },
  {
    title: 'Click 300 ms gec işləyir',
    caption:
      'Click handler yalnız indi işləyir. İstifadəçi üçün səhifə saniyənin üçdə biri qədər donub qaldı. Interaction to Next Paint (INP) məhz bu cür gecikməni ölçür.',
  },
  {
    title: 'Eyni iş, 30 ms-lik hissələrlə',
    caption:
      'İkinci job eyni 300 ms-lik işi on dəfə 30 ms-lik çağırış kimi görür. Başlanğıcda başqa bir click gəlir. İlk hissə işləyir: 30 ms long task deyil.',
  },
  {
    title: 'await pause() click-i içəri buraxır',
    caption:
      'await pause() task-ı bitirir və növbəti hissəni yeni timer kimi növbəyə qoyur. Click daha əvvəl növbəyə düşmüşdü, ona görə boşluqda, gəldikdən təxminən 30 ms sonra işləyir.',
  },
  {
    title: 'Heç bir long task yoxdur',
    caption:
      'Qalan hissələr hər task-da bir dənə işləyir. Observer 50 ms-dən uzun heç nə görmədi, click isə 50 ms-dən az gözlədi. Main thread heç vaxt uzun müddət tutulmadı.',
  },
  {
    title: 'Daha sürətli yox, daha həssas',
    caption:
      'Bölmək işi bir az gec bitirir, çünki hər yield bir neçə ms-ə başa gəlir. Dəyişən başqa hər şeyin nə qədər gözlədiyidir: ən çox bir hissə qədər.',
  },
]

export const legend = [
  'indi işləyir',
  'long task / click-in gözlədiyi vaxt',
  'qısa task (50 ms-dən az)',
  'click, emal olunub',
  'click, növbədə',
  'long task-ın arxasında ilişib',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Main thread eyni anda bir <Term>task</Term> işlədir: script, timer callback-i, event handler. Input, digər
          callback-lər və render cari task qayıdana qədər gözləyir. <Term>Long task</Term> 50 ms-dən uzun istənilən
          task-dır, istifadəçinin gecikməni hiss etməyə başladığı hədd. Brauzer hər birini{' '}
          <Code>PerformanceObserver</Code>-ə bildirir, performance paneli isə onları qırmızı küncə işarələyir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="Nə bloklayır">
            istənilən sinxron iş: loop, böyük string-in <Code>JSON.parse</Code>
            -ı, sort, ölçüləri oxumaqla məcbur edilən layout. Onu promise-ə və ya <Code>async</Code> funksiyaya bükmək
            heç nəyi dəyişmir.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Nə yield edir">
            task-ı bitirmək: timer üzərində (<Code>setTimeout</Code>), mövcud olduğu yerdə{' '}
            <Code>scheduler.yield()</Code> üzərində və ya real I/O üzərində <Code>await</Code>. Artıq resolve olmuş
            promise-i await etmək eyni task-da microtask işlədir və yield etmir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Nə etməli">
            işi bir neçə ms-lik hissələrə böl və aralarında yield et, işi azalt və ya onu main thread-dən worker-ə köçür
            (bax{' '}
            <LessonLink course="web" slug="web-workers">
              Web worker-lər
            </LessonLink>
            ).
          </KeyItem>
        </KeyList>
        <p>
          Task-ın frame-lər arasında harada oturduğu CSS kursunun{' '}
          <LessonLink course="css" slug="frame-lifecycle">
            frame lifecycle
          </LessonLink>{' '}
          dərsində, task növbəsindən necə seçildiyi isə{' '}
          <LessonLink course="js" slug="event-loop">
            event loop
          </LessonLink>{' '}
          dərsində izah olunur.
        </p>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Long task 50 ms-dən uzun bir task-dır. Onun entry-si yalnız 50 ms-i keçən hissəni yox, bütün task-ı əhatə edir.',
            'İşləyən task-ı heç nə kəsmir: onun vaxtı gələn click o qayıdana qədər gözləyir.',
            'İşi bölmək yalnız hər hissə task-ı bitirəndə kömək edir: Promise.resolve()-u yox, timer-i və ya scheduler.yield()-i await et.',
            'Bölmək ümumi vaxtı bir az uzadır. Məsələ sənin nə qədər tez bitirməyin yox, başqalarının nə qədər gözləməsidir.',
            'Performance profile-da hansı funksiyanın vaxt apardığını görmək üçün long task-ı aç.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="async main thread-dən kənar demək deyil">
            <Code>async</Code> funksiya da, <Code>new Promise</Code> executor-u da ilk real gözləməyə qədər sinxron
            işləyir. Worker işlətmirsənsə, səhifədəki bütün JavaScript bir thread-i bölüşür.
          </Trap>
          <Trap title="Entry yavaş funksiyanın adını demir">
            Longtask entry-si başlama vaxtını və müddəti, ən çox da işlədiyi frame və ya container-i verir. Funksiyanı
            tapmaq üçün profile yaz (CPU profile-lar dərsinə bax) və ya işə qarışan script-ləri sadalayan daha yeni{' '}
            <Code>long-animation-frame</Code> entry-lərini işlət.
          </Trap>
          <Trap title="Səhifə yüklənərkən long task-lar">
            Səhifə yüklənərkən long task-lar, hələ heç kim click etməsə belə, ilk qarşılıqlı əlaqəni gecikdirir. İlk
            ekran üçün lazım olmayan işi təxirə sal.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə headless Edge-də, http://localhost üzərindən işləyir. Müddətlər ən yaxın 100 ms-ə və ya “under 50
            ms”-ə yuvarlaqlaşdırılır, ona görə çıxış hər dəfə eynidir. <Code>done()</Code> checker tərəfindən təyin
            olunur və sadəcə işi bitirir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.html"
            question="Bir timer-də iki 40 ms-lik çağırış, sonra iki ayrı timer-də iki 40 ms-lik çağırış. Neçə long task?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Birinci timer iki çağırışı bir task-da işlədir: 80 ms, bu long task-dır. Digər iki timer hər biri 40 ms-lik ayrı task-lardır, ikisi də 50 ms həddindən aşağı. Sayılan funksiya yox, task-dır."
          />
          <Quiz
            filename="predict.html"
            question="processAll-u təsdiqləyərdinmi? Müəllif deyir ki, promise qaytarmaq səhifəni həssas saxlayır."
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Xeyr. Promise executor-u sinxron işləyir, ona görə bütün 300 ms-lik iş eyni task-ın içində, click işləməzdən əvvəl baş verir. Bu bir long task-dır. Loop-u böl və hissələr arasında timer-i (və ya scheduler.yield()-i) await et, ya da onu worker-ə köçür."
          />
          <Quiz
            filename="predict.html"
            question="On 30 ms-lik hissə, əvvəlcə Promise.resolve(), sonra 0 ms-lik timer ilə yield edərək. Hər birində neçə long task?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Resolve olmuş promise-i await etmək task bitməzdən əvvəl işləyən microtask-da davam edir: on hissənin hamısı bir 300 ms-lik task olur. Timer task-ı bitirir və növbəti hissəni yenisində başladır, ona görə heç bir task 50 ms-ə çatmır."
          />
        </div>
      </Section>
    </Article>
  )
}
