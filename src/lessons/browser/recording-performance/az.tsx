import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Recording performance". Technical terms (Performance, long task, layout, layout shift, CLS,
 * main thread, Bottom-up, Summary…) and code stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Bütöv sessiyanı yox, bir hərəkəti yaz',
    caption: 'Record-a bas, yavaş olan bir şeyi et, stop-a bas. Bir click ətrafında qısa yazını oxumaq asandır; bir dəqiqəlik ora-bura klikləməni yox.',
  },
  {
    title: 'Məşğul click handler-i',
    caption: 'Sort 200 ms fırlanır. O işləyərkən main thread paint edə, scroll edə və ya başqa click-ə cavab verə bilmir: səhifə donmuş görünür.',
  },
  {
    title: 'Main track-də long task',
    caption: '50 ms-dən uzun hər task Main track-də qırmızı künc alır. Burada bir dənədir, təxminən 200 ms. Onun üstünə klik et, Bottom-up tab-ı vaxtı aparan funksiyanı göstərir.',
  },
  {
    title: 'Oxu, yaz, oxu: forced layout',
    caption: 'Hər dövr width yazır, sonra offsetWidth oxuyur. Oxumaq üçün təzə həndəsə lazımdır, ona görə brauzer səhifənin layout-unu sənin loop-unun içində yenidən hesablayır: hər sətir üçün bir dəfə.',
  },
  {
    title: 'Bir dəfə oxu, sonra yaz',
    caption: 'Düzəldilmiş handler width-i hər hansı yazıdan əvvəl bir dəfə oxuyur. Yazı yalnız bir neçə Layout event-i göstərir, brauzerin özü etdiklərini.',
  },
  {
    title: 'Gec gələn banner',
    caption: 'promo.js boş promo yerini load-dan 300 ms sonra doldurur. Altındakı hər şey 120 px aşağı tullanır, bəlkə də istifadəçi məhz klikləmək istəyəndə.',
  },
  {
    title: 'Layout shifts track-i',
    caption: 'Reload yazısı bir layout shift göstərir. Ona klik et, DevTools yerindən oynayan node-ların konturunu çəkir. Onun balı CLS-ə əlavə olunur: 0.14, Google bunu needs improvement sayır.',
  },
  {
    title: 'Yeri əvvəlcədən saxla',
    caption: 'fixed.html banner gəlməzdən əvvəl yerə min-height: 120px verir. Eyni script onu doldurur, altdakı heç nə tərpənmir və yazıda shift yoxdur.',
  },
]

export const legend = ['indi işdədir', 'sakit duran kod və ya track', 'düzəliş, təmiz yazı', 'long task, forced layout, shift', 'bu yazıda yoxdur']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>Performance</Term> paneli sən səhifəni işlədərkən brauzerin millisaniyə-millisaniyə nə etdiyini yazır.
          İstifadəçilərin “yavaş” dediyi şeylərin çoxu üç yerdə görünür: main thread-də <Term>long task</Term>, öz
          kodunun içində <Term>forced layout</Term>-lar və məzmunu istifadəçinin barmağının altından tərpədən{' '}
          <Term>layout shift</Term>-lər. Yaxşı yazı qısadır və bir hərəkəti əhatə edir, ona görə bunların hər birinin
          klik edə biləcəyin səbəbi olur.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="Main track">
            hər task üçün bir zolaq. 50 ms-dən uzun task-lar qırmızı künc alır: onlar zamanı səhifə paint edə və cavab
            verə bilmir. Birinə klik et, Bottom-up vaxtı aparan funksiyaları siyahıya alır.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Layout event-ləri">
            task-ın içində bənövşəyi zolaqlar. Qırmızı künclü və Summary-də “Forced reflow” yazılanı sənin kodunun yazıdan
            sonra həndəsə oxumasından yaranıb; Summary sətrə link verir.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Layout shifts">
            ayrıca track (köhnə versiyalarda Experience track-i). Hər shift yerindən oynayan node-ların konturunu çəkir və
            balını CLS-ə əlavə edir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Summary">
            seçilmiş aralıqdakı vaxt scripting, rendering və painting-ə bölünmüş halda: üç problemdən hansının səndə
            olduğuna ilk ipucu.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Yazını oxumaq">
        <p>
          Record et, hərəkəti et, dayandır. Yaxınlaşmaq üçün timeline-da click-in ətrafını seç, sonra yuxarıdan aşağı oxu:
          Interactions track-i click-i, altındakı Main track isə onun başlatdığı task-ı göstərir. O task-ın qırmızı
          küncü varsa, onu seç və vaxtın hansı funksiyaya aid olduğunu görmək üçün <Term>Bottom-up</Term>-ı aç; bu ağacı
          necə oxumaq Debugging kursunun{' '}
          <LessonLink course="debug" slug="cpu-profiles">
            CPU profile-ları
          </LessonLink>{' '}
          və{' '}
          <LessonLink course="debug" slug="long-tasks">
            long task-lar
          </LessonLink>{' '}
          dərslərindədir. Bir task-ın içində çoxlu qısa bənövşəyi Layout zolağı read/write loop-u deməkdir; bunun niyə
          baş verdiyi CSS kursunun{' '}
          <LessonLink course="css" slug="layout-thrashing">
            layout thrashing
          </LessonLink>{' '}
          dərsindədir. Shift-lər üçün reload yaz (dairəvi oxlu düymə navigation-dan yazır) və Layout shifts track-ini oxu;
          CLS və digər metrikalar{' '}
          <LessonLink course="web" slug="web-vitals">
            Web vitals
          </LessonLink>{' '}
          dərsində izah olunur.
        </p>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Hər dəfə bir hərəkət yaz, bir neçə saniyəlik, və nəyisə oxumazdan əvvəl onun ətrafına yaxınlaş.',
            'Panelin ayarlarında 4× CPU throttling-i aç: noutbukun orta səviyyəli telefonun hiss edəcəyi long task-ları gizlədir.',
            'Əvvəl qırmızı küncləri oxu: Main-də long task-lar, Layout-da forced reflow-lar.',
            'Forced layout yazıdan sonra həndəsə oxuyan sətrə işarə edir; loop-dan əvvəl bir dəfə oxu.',
            'Shift-ləri reload-dan yaz və yer saxlayaraq düzəlt (min-height, aspect-ratio, şəkillərdə width və height).',
            'Extension-lar öz task-larını əlavə etməsin deyə guest və ya incognito pəncərəsində yaz.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="İşi bölmək yalnız hər hissə qısa olanda kömək edir">
            Quiz 1 200 ms-i <Code>setTimeout</Code> ilə səkkiz 25 ms-lik hissəyə bölür və long task yox olur: hissələr
            arasında brauzer paint edə və input-u emal edə bilir. İki 100 ms-lik hissə yenə iki long task olardı.
          </Trap>
          <Trap title="Click-dən dərhal sonrakı shift sayılmır">
            Click, toxunuş və ya düymə basışından sonrakı 500 ms ərzindəki shift-lər gözləniləndir (dəyişikliyi istifadəçi
            istəyib) və CLS-ə daxil edilmir, ona görə quiz 2 sıfır yazır. Load-dan sonra timer ilə gələn eyni banner
            sayılır. Yazında CLS-in aşağı olması gec gələn məzmunun səhifəni heç vaxt tərpətmədiyi demək deyil.
          </Trap>
          <Trap title="getBoundingClientRect də layout-u məcbur edir">
            Hər həndəsə oxuması (offsetWidth, getBoundingClientRect, scrollTop, layout dəyərləri üçün getComputedStyle)
            yazıdan sonra təzə layout tələb edir. Birini digəri ilə əvəz etmək, quiz 3-dəki kimi, heç nəyi dəyişmir; yazı
            yenə 40+ layout göstərir.
          </Trap>
          <Trap title="Console-un göstərdiyi">
            Nümunə localhost:5300-də xidmət olunan kiçik saytdır və headless Edge-də açılır. <Code>page.perf()</Code>{' '}
            hərəkəti panelin yazdığı <Code>devtools.timeline</Code> kateqoriyaları ilə <Code>Tracing.start</Code> və{' '}
            <Code>Tracing.end</Code> arasına alır, sonra trace event-lərini sayır: main thread-də 50 ms-dən uzun{' '}
            <Code>RunTask</Code>, <Code>Layout</Code> və yaxın input olmadan <Code>LayoutShift</Code>. Vaxtlar qruplaşdırılır,
            layout sayları isə “few” və ya “40+” kimi çap olunur, çünki run-dan run-a bir-iki dəfə dəyişir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Handler indi eyni 200 ms-lik işi səkkiz 25 ms-lik hissə kimi, hər birini öz setTimeout-unda edir. Yazı nə göstərir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Hər hissə ayrıca task-dır və heç biri 50 ms-dən uzun deyil, ona görə heç bir task qırmızı künc almır. Ümumi iş eynidir, amma hissələr arasında brauzer paint edə və input-a cavab verə bilir."
          />
          <Quiz
            filename="predict.js"
            question="Banner Show offers-ə click ilə əlavə olunur. Yazı neçə layout shift sayır?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Məzmun yenə tərpənir, amma shift istifadəçinin click-indən dərhal sonra gəlir, ona görə yaxın input-lu kimi işarələnir və CLS-ə daxil edilmir. İstifadəçilər klikləyəndə səhifənin dəyişməsini gözləyir."
          />
          <Quiz
            filename="predict.js"
            question="Bu PR-ı təsdiq edərdinmi? Deyir ki, getBoundingClientRect()-ə keçmək forced layout-ları dayandırır."
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Xeyr. getBoundingClientRect() də aktual həndəsə tələb edir və loop yenə hər oxumadan əvvəl width yazır, ona görə yazı 40+ layout göstərir. Width-i loop-dan əvvəl bir dəfə oxu."
          />
        </div>
      </Section>
    </Article>
  )
}
