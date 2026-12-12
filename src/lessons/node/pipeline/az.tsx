import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Transform streams and pipeline". Technical terms (stream, Transform, Readable,
 * Writable, pipe, pipeline, chunk, source, sink, callback, error, destroy, tick, listener…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Transform',
    caption:
      'Transform bir tərəfdən Writable, o biri tərəfdən Readable-dır. transform()-un done(null, x)-ə verdiyi hər şey readable tərəfdən çıxır. Burada: chunk "bad" deyilsə, böyük hərflə.',
  },
  {
    title: 'Zəncir 1: pipe()',
    caption:
      "pipe() s1 → t1 → sink-i birləşdirir və təyinatı qaytarır, ona görə çağırışlar zəncirlənir. Hər pipe() yalnız iki stream-i bağlayır. Error listener-i yalnız t1-dədir.",
  },
  {
    title: 'Zəncir 2: pipeline()',
    caption:
      'pipeline() bütün zənciri və bir callback qəbul edir. Hələ heç nə axmır: hər iki source sonrakı tick-də oxumağa başlayır, ona görə iki zəncir yan-yana işləyir.',
  },
  {
    title: "'one' transform()-a girir",
    caption: "Hər source 'one'-ı öz Transform-una verir. transform() onu 'ONE'-a çevirir və readable tərəfə push edir.",
  },
  {
    title: 'Hər iki sink ONE yazır',
    caption: 'Writable-lar aldıqlarını log edir. Zəncirlər növbələşir, ona görə pipe: və pipeline: bir-birini əvəz edir.',
  },
  {
    title: "'bad' ortada uğursuz olur",
    caption:
      "Növbəti chunk: 'bad'. transform() done(new Error(...)) çağırır. Transform özünü destroy edir və 'error' emit edəcək. Hər iki zəncir eyni xətaya düşür.",
  },
  {
    title: 'pipe(): bunu yalnız t1 eşidir',
    caption:
      "t1-in error listener-i işləyir. pipe() yalnız s1-i t1-dən unpipe etdi, başqa heç nə. s1 içində 'two' ilə pause olunub; sink data və ya end gözləyir.",
  },
  {
    title: 'source destroyed? false',
    caption:
      's1-i heç kim destroy etmədi. File stream-də bu açıq file descriptor deməkdir, socket-də açıq bağlantı. Sink də heç vaxt end olunmur.',
  },
  {
    title: 'pipeline(): hamısını sök',
    caption:
      "pipeline() hər stream-i izləyir. Bir xəta, və o, qalanlarını destroy edir: sink-i və source-u da, buffer-dəki 'two' ilə birlikdə.",
  },
  {
    title: 'Callback, bir dəfə',
    caption:
      'Yalnız indi, hər stream destroy olunandan sonra, callback işləyir, düz bir dəfə, ilk error ilə. Hər stream-də listener lazım deyil, tutulmayan error event-i də yoxdur.',
  },
  {
    title: 'source destroyed? true',
    caption: 'Callback işləyəndə s2 artıq destroy olunub. Zəncir 2-dən yaddaş və ya handle saxlayan heç nə qalmır.',
  },
  {
    title: 'Zəncir 1 ilişib qalır',
    caption:
      'Test run-da 100 ms sonra yenidən yoxlandı: s1 hələ destroy olunmayıb, sink end olunmayıb. Ortası qırılmış pipe() zənciri process çıxana qədər sızdırır.',
  },
]

export const legend = ['gözləyir / stream açıq', 'indi transform()-da', 'yazılıb', 'destroy olunub', 'error']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>Transform</Term> iki tərəfli stream-dir: içəri yazılan chunk-lar sənin <Code>transform()</Code>{' '}
          funksiyandan keçir və readable tərəfdən çıxır. Source ilə sink arasında zəncirlənəndə o, konveyerin bir
          mərhələsidir. Sual budur: bir mərhələ sınanda nə olur? <Code>pipe()</Code> yalnız iki stream-i birləşdirir və
          onların arasında backpressure-u idarə edir; onların ömrünə sahib deyil. <Code>pipeline()</Code> isə bütün
          xəttə sahibdir: harasa düşən error hər stream-i destroy edir və bir callback-ə gəlir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Source və sink">
            chunk verən Readable və onları qəbul edən Writable. Hər biri resurs saxlayır: file, socket, buffer.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="transform(chunk, enc, done)">
            hər chunk üçün bir dəfə işləyir. <Code>done(null, out)</Code> nəticəni push edir, <Code>done(err)</Code>{' '}
            stream-i uğursuz edir.
          </KeyItem>
          <KeyItem swatch="bg-neutral" name="Destroy olunub">
            həmişəlik bağlıdır: buffer-lər atılıb, handle-lar buraxılıb, <Code>'close'</Code> emit olunub.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            <>
              <Code>a.pipe(b)</Code> <Code>b</Code>-ni qaytarır. Error-lar zəncir boyu ötürülmür: hər stream-ə öz{' '}
              <Code>'error'</Code> listener-i lazımdır, yoxsa process çökür.
            </>,
            <>
              <Code>pipe()</Code>-ın təyinatı error verəndə source yalnız unpipe olunur və pause halında qalır. Heç vaxt
              destroy olunmur.
            </>,
            <>
              <Code>pipeline(...streams, cb)</Code> hər hansı stream error verəndə hamısını destroy edir, sonra{' '}
              <Code>cb(err)</Code>-ni bir dəfə çağırır. Uğurda <Code>cb()</Code> son stream bitəndən sonra işləyir.
            </>,
            <>
              <Code>require('node:stream/promises').pipeline</Code> isə promise qaytarır: onu <Code>try</Code>/
              <Code>catch</Code> içində <Code>await</Code> et. O, transform kimi async generator funksiyalarını da qəbul
              edir.
            </>,
            'Həm pipe(), həm pipeline() növbəti mərhələ backpressure bildirəndə source-u pause edir.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Son stream-dəki listener kifayət deyil">
            <Code>src.pipe(t).pipe(out).on('error', …)</Code> yalnız <Code>out</Code>-a qulaq asır. <Code>src</Code>{' '}
            və ya <Code>t</Code>-dəki error tutulmur və process-i yıxır.
          </Trap>
          <Trap title="Sızma səssizdir">
            Qırılmış <Code>pipe()</Code> zəncirindən sonra source öz file descriptor-unu və ya socket-ini saxlayır, sink
            isə heç vaxt <Code>end</Code> görmür. Heç bir xəbərdarlıq çap olunmur; handle sadəcə process çıxana qədər
            açıq qalır.
          </Trap>
          <Trap title="done-ı iki dəfə çağırma">
            <Code>transform()</Code>-da hər chunk üçün <Code>done</Code>-ı düz bir dəfə çağır:{' '}
            <Code>return done(err)</Code> yaz və ya <Code>else</Code> işlət. İkinci çağırış ERR_MULTIPLE_CALLBACK error-u
            verir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="Heç yerdə error listener-i yoxdur. Nə olur?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="pipe() stream-ləri sinxron birləşdirir və qayıdır, ona görə əvvəl 'wired' çap olunur. Sonrakı tick-də Transform uğursuz olur, 'error' emit edir və onda listener olmadığı üçün Node throw edir, process 1 kodu ilə çıxır."
          />
          <Quiz
            question="Async generator ilə promise versiyası: nə log olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="1 '10'-a çevrilir və sink-ə çatır. 2-də generator throw edir, pipeline source-u və sink-i destroy edir və await olunan promise reject olur. 'finished' heç işləmir; catch error-u alır."
          />
          <Quiz
            question="pipe() ilə source uğursuz olur. Təyinat təmizlənirmi?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="pipe() error-ları və destroy-u ötürmür. Heç nə dest-ə source-un getdiyini demir: o, nə end, nə də destroy olunur. pipeline(src, dest, cb) onu destroy edərdi."
          />
        </div>
      </Section>
    </Article>
  )
}
