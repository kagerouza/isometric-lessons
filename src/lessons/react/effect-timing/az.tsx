import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Effect timing". Technical terms (render, commit, paint, effect, cleanup,
 * layout effect, dependency array, DOM…) stay in English, as do code and scene labels.
 */

export const steps: StepCopy = [
  {
    title: 'root.render(<App />)',
    caption: 'Hər update eyni pipeline-dan keçir: render, commit, layout effect-lər, paint, effect-lər. Hər log sətrinin hansı mərhələdən gəldiyinə bax.',
  },
  {
    title: 'Render: App işləyir',
    caption: 'React App-i çağırır. O, n = 0 oxuyur və log yazır. Render yalnız UI-ın necə olmalı olduğunu hesablayır; səhifə hələ boşdur.',
  },
  {
    title: 'Effect-lər qeyd olunur, işləmir',
    caption:
      'useLayoutEffect və hər iki useEffect React-ə bir funksiya və dependency array verir. React onları fiber-də saxlayır. Render zamanı heç biri işləmir.',
  },
  {
    title: 'Commit: DOM dəyişir',
    caption: 'React <button>-u yaradır və səhifəyə əlavə edir. DOM-da artıq "0" var, amma ekran hələ paint olunmayıb.',
  },
  {
    title: 'useLayoutEffect işləyir',
    caption:
      'Hələ commit-in içindəyik, brauzer paint etməmişdən əvvəl. DOM artıq "0" göstərir, ona görə element-ləri ölçmək və ya layout-u titrəmədən düzəltmək üçün yer budur.',
  },
  {
    title: 'Paint',
    caption:
      'React thread-i geri verir. Brauzer paint edir və istifadəçi 0 görür. Passive effect-lər sonrakı task-ı gözləyir; ilk render-də React adətən əvvəlcə paint-ə imkan verir.',
  },
  {
    title: 'useEffect [n] işləyir',
    caption: 'İndi passive effect-lər elan olunduqları ardıcıllıqla işləyir. Subscription, timer və fetch üçün yer budur.',
  },
  {
    title: 'useEffect [] işləyir',
    caption: 'Boş dependency array "yalnız ilk commit-dən sonra" deməkdir. Mount zamanı array-indən asılı olmayaraq hər effect işləyir.',
  },
  {
    title: 'Klik: setN(1)',
    caption: 'Klik App-ə update növbəyə qoyur. Eyni pipeline-dan yeni keçid başlayır.',
  },
  {
    title: 'n = 1 ilə render',
    caption: 'App yenidən işləyir və yeni array-lərlə yeni effect funksiyaları qaytarır. React hər array-i əvvəlkiylə müqayisə edir: [n] [0]-dan [1]-ə dəyişdi, [] isə [] qalır.',
  },
  {
    title: 'Commit: mətn 1 olur',
    caption: 'React yeni mətni mövcud button-a yazır. DOM 1 deyir; ekran hələ 0 göstərir.',
  },
  {
    title: 'Render 0-ın layout cleanup-ı',
    caption:
      'Yeni layout effect işləməzdən əvvəl React əvvəlkinin qaytardığı cleanup-ı çağırır. O cleanup n = 0 üzərində closure-dur, ona görə 0 yazır.',
  },
  {
    title: 'n = 1 ilə useLayoutEffect',
    caption: 'Sonra yeni layout effect işləyir və yenilənmiş DOM-u oxuyur. Paint hələ yoxdur: istifadəçi 1-i görməyib.',
  },
  {
    title: 'Render 0-ın effect cleanup-ı',
    caption:
      'Klik discrete event-dir, ona görə React bu keçidin passive effect-lərini gözləmədən dərhal işlədir. Əvvəlcə köhnə [n] cleanup-ı, n = 0 ilə.',
  },
  {
    title: 'effect [n] işləyir, [] keçilir',
    caption: 'Yeni [n] effect-i n = 1 ilə işləyir. [] effect-inin array-i dəyişməyib, ona görə React onu keçir və heç bir cleanup çağırmır.',
  },
  {
    title: 'Paint',
    caption:
      'Brauzer 1-i yalnız indi paint edir. Layout effect-lər həmişə paint-dən əvvəl işləyir; adi effect-lər adətən sonra, amma burada klik onları qabağa çəkdi.',
  },
]

export const legend = ['indi işləyir', 'bu keçiddə işləyib', 'keçildi: deps eyni', 'update növbədə']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Hər update eyni pipeline-dan keçir. Kodunun hansı mərhələdə işlədiyini bilsən, onun nəyi gördüyünü və istifadəçinin
          nəyi gördüyünü də bilərsən.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="Render">
            React component-ini çağırır. O təmiz olmalıdır: DOM yox, subscription yox. Effect-lər burada sadəcə qeyd olunur.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Commit">
            React fərqləri DOM-a tətbiq edir. Sonra, yenə sinxron şəkildə, layout cleanup-ları və <Code>useLayoutEffect</Code>-i
            işlədir.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Paint">
            Brauzer yeni DOM-u çəkir. İstifadəçinin dəyişikliyi görə bildiyi ilk an budur.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Passive effect-lər">
            əvvəlcə <Code>useEffect</Code> cleanup-ları, sonra <Code>useEffect</Code> setup-ları. Adətən paint-dən sonra, ayrıca
            task-da; klik kimi discrete event-dən sonra isə React onları commit-in dərhal ardınca işlədir.
          </KeyItem>
        </KeyList>
        <p>
          <Term>Dependency array</Term> effect-in bu keçiddə ümumiyyətlə işləyib-işləməyəcəyini həll edir. React hər elementi
          əvvəlki render-inki ilə <Code>Object.is</Code> vasitəsilə müqayisə edir: array yoxdursa hər commit, <Code>[]</Code>{' '}
          yalnız birinci, <Code>[n]</Code> isə <Code>n</Code> dəyişəndə.
        </p>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Effect-lər heç vaxt render zamanı işləmir. Hər hansı effect-in görə biləcəyi ən erkən şey commit olunmuş DOM-dur.',
            'useLayoutEffect DOM dəyişikliyindən sonra, paint-dən əvvəl işləyir. Layout-u titrəmədən ölçmək və ya düzəltmək üçün ondan istifadə et.',
            'useEffect adətən paint-dən sonra işləyir. Bu ardıcıllığa güvənmə: klik və düymə basma update-lərində React onu paint-dən əvvəl də işlədə bilər.',
            'Effect yenidən işləməzdən əvvəl React əvvəlki işin cleanup-ını çağırır. Hər cleanup onu yaradan render-in dəyərlərini görür.',
            'Unmount zamanı React qalan bütün cleanup-ları işlədir. Dependency array-i ilə keçilən effect köhnə cleanup-ını yenidən işləyənə və ya unmount olana qədər saxlayır.',
            'Bir component-də eyni növ effect-lər elan olunduqları ardıcıllıqla işləyir; bütün layout effect-lər bütün passive effect-lərdən əvvəl gəlir.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Development-də mount effect-ləri iki dəfə işləyir (yalnız StrictMode)">
            Development-də <Code>{'<StrictMode>'}</Code> altında React mount edir, hər effect-i işlədir, hər cleanup-ı işlədir,
            sonra effect-ləri yenidən işlədir. Bu, cleanup-ının setup-ı geri qaytardığını yoxlayan, yalnız dev-ə aid yoxlamadır.
            Production hər effect-i bir dəfə işlədir, StrictMode olmayan bu dərsdəki kimi.
          </Trap>
          <Trap title="useLayoutEffect paint-i bloklayır">
            Layout effect-dəki hər şey, eləcə də onun yaratdığı istənilən state update istifadəçi kadr görməzdən əvvəl bitir.
            Onu ölçmə və kiçik düzəlişlər üçün saxla; orada yavaş iş ekranda da yavaş görünür.
          </Trap>
          <Trap title="Cleanup köhnə dəyərləri, amma yeni DOM-u görür">
            Layout cleanup əvvəlki render-in state-i üzərində closure-dur, amma React yeni DOM-u artıq yazandan sonra işləyir.
            Cleanup-da DOM-u oxusan, yeni versiyanı alacaqsan.
          </Trap>
          <Trap title="Array-dəki obyektlər effect-i hər dəfə yenidən işlədir">
            <Code>{'[{ id }]'}</Code> və ya render-də yaradılan funksiya hər dəfə yeni dəyərdir, ona görə <Code>Object.is</Code>{' '}
            heç vaxt uyğun gəlmir. Primitive-lərdən asılı ol, ya da obyekti effect-in içinə köçür.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="Üç dependency array: klikdə hansı effect-lər işləyir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Mount zamanı hər effect işləyir. Klik yalnız b-ni dəyişir. Array-siz effect hər commit-dən sonra işləyir; [] heç vaxt dəyişmir; [a] hələ [0]-dır, ona görə keçilir."
          />
          <Quiz
            question="Dependency-ni dəyişmək, sonra unmount: nə log olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="id dəyişəndə React əvvəlcə köhnə cleanup-ı (id 1 üzərində closure) işlədir, sonra id 2 ilə yeni effect-i. Timer-i gizlətmək onu unmount edir və bu, id 2-ni saxlayan son cleanup-ı işlədir."
          />
          <Quiz
            question="Handler, render və hər iki effect növü: hansı ardıcıllıqla?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="setN dərhal render etmir: əvvəlcə handler bitir. Sonra render, sonra commit-in içində layout effect, sonra passive effect. useEffect-i useLayoutEffect-dən yuxarıda elan etmək bunu dəyişmir."
          />
        </div>
      </Section>
    </Article>
  )
}
