import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Inside one frame". Technical terms (frame, task, microtask, requestAnimationFrame, rAF,
 * callback, style, layout, paint, composite, ResizeObserver, setTimeout, timestamp, main thread…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Script bir task-dır',
    caption:
      'Bütün script tək bir task kimi işləyir. requestAnimationFrame hələ heç nə işlətmir: rAF 1 və rAF 2-ni brauzerin növbəti frame-in əvvəlində çağırdığı siyahıya qoyur.',
  },
  {
    title: 'script birinci çap olunur',
    caption: 'İşləyən task-ı heç nə kəsmir, ona görə script istənilən callback-dən əvvəl çap olunur. Sonra task bitir və stack boşalır.',
  },
  {
    title: 'Frame rAF ilə başlayır',
    caption:
      'Brauzer frame render etməyə qərar verəndə ilk rendering addımı requestAnimationFrame callback-lərini istənildikləri sıra ilə işlətməkdir. Birinci rAF 1 gedir.',
  },
  {
    title: 'Layout-dan əvvəl yazı',
    caption:
      'rAF style və layout-dan əvvəl işləyir, ona görə bu width dəyişikliyi elə bu frame-in layout-una düşür. Heç kim onu geri oxumur, ona görə heç nə məcbur olunmur: frame-in öz layout-unu gözləyir.',
  },
  {
    title: 'Daha üç callback, üç yer',
    caption:
      'Promise reaksiyası microtask queue-ya, setTimeout task queue-ya gedir. rAF-ın içində istənilən rAF isə növbəti frame-in siyahısına düşür: bu frame-in siyahısı artıq bağlanıb.',
  },
  {
    title: 'Microtask-lar hər callback-dən sonra işləyir',
    caption:
      'rAF 1 qayıdır və stack boşdur, ona görə microtask queue dərhal, rAF 2-dən əvvəl boşalır. rAF olsun, olmasın, hər callback-dən sonra microtask checkpoint gəlir.',
  },
  {
    title: 'rAF 2: eyni frame, eyni vaxt',
    caption:
      'Bir frame-dəki hər callback eyni timestamp alır: çağırıldığı an yox, frame-in başlama vaxtı. Ona görə rAF 1 artıq işləsə də, rAF 2 dəqiq t1-i görür.',
  },
  {
    title: 'Style, sonra layout',
    caption:
      'rAF siyahısı bitəndən sonra brauzer style-ı yenidən hesablayır və son frame-dən bəri edilən bütün dəyişikliklər üçün layout-u bir dəfə işlədir. Box 200 px-də layout olunur.',
  },
  {
    title: 'Observer-lər yeni layout-u görür',
    caption:
      'ResizeObserver callback-ləri layout-dan sonra, paint-dən əvvəl işləyir. Ona görə 200 göstərir: rAF 1-də yazılan, artıq layout olunmuş, amma hələ ekranda olmayan en.',
  },
  {
    title: 'Paint və composite',
    caption:
      'Sonra paint pikselləri qeyd edir, compositor isə layer-ləri ekrana çıxarır. 60 Hz-də bütün bunlar, sənin callback-lərin də daxil, təxminən 16.7 ms-ə sığmalıdır.',
  },
  {
    title: 'Timer frame-i gözlədi',
    caption:
      'setTimeout(0) rAF 1 zamanı queue-ya düşdü, amma timer task-dır, task isə heç vaxt rendering-in ortasında işləmir. O, bu frame-dən sonra, növbətisindən xeyli əvvəl işləyir.',
  },
  {
    title: 'Növbəti frame',
    caption:
      'rAF 1-in içində istənilən rAF yalnız indi, sonrakı frame-in əvvəlində işləyir. Özünü təkrar istəyən rAF hər frame-də dəqiq bir dəfə işləyir: hər JS animasiya loop-unun əsası budur.',
  },
  {
    title: 'Kodun harada olmalıdır',
    caption:
      'Vizual yazıları requestAnimationFrame-ə, style və layout-dan əvvələ qoy. Layout oxumaları ResizeObserver-də və ya növbəti rAF-da pulsuzdur. İstənilən callback-də uzun iş bütün frame-i gecikdirir.',
  },
]

export const legend = ['indi işləyir', 'queue-da · frame mərhələsi', 'bu frame-də bitdi', 'növbəti frame-i gözləyir']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Main thread <Term>task</Term>-ları (script-lər, event-lər, timer-lər) işlətməklə, yeni frame vaxtı çatanda
          isə sabit <Term>rendering</Term> ardıcıllığı ilə növbələşir: <Code>requestAnimationFrame</Code> callback-ləri, style,
          layout, ResizeObserver, paint, sonra compositor-a ötürmə. Rendering heç vaxt task-ı kəsmir, task da heç vaxt
          rendering-in ortasında işləmir. Hər iki növ callback-dən sonra <Term>microtask</Term> queue boşalır. 60
          Hz-də brauzer hər 16.7 ms-dən bir frame hədəfləyir; callback-lərin nə qədər çəkirsə, bu büdcədən gedir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="İşləyir">
            main thread-də eyni anda bir callback: script, timer, rAF callback-i, observer.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Queue-da">
            task-lar cari task-ı və vaxtı çatmış frame-i gözləyir; microtask-lar yalnız cari callback-in qayıtmasını
            gözləyir; rAF callback-ləri növbəti frame-i gözləyir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Bu frame-də bitdi">
            son frame-dən bəri edilən bütün dəyişikliklər üçün bir dəfə işləyən mərhələlər.
          </KeyItem>
          <KeyItem swatch="bg-neutral" name="Növbəti frame">
            rAF callback-inin içindən istənilən rAF. Cari frame-in siyahısı o başlayanda bağlanır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Bir frame-də: rAF callback-ləri, sonra style və layout, sonra ResizeObserver, sonra paint və composite.',
            'Microtask-lar hər callback-dən sonra işləyir, ona görə rAF 1-dəki promise rAF 2 başlamazdan əvvəl həll olunur.',
            'Bir frame-dəki bütün rAF callback-ləri eyni timestamp alır: frame-in başlama vaxtı.',
            'rAF callback-i zamanı istənilən rAF cari frame-də yox, həmişə növbəti frame-də işləyir.',
            'Rendering zamanı queue-ya düşən setTimeout task-dır: frame-in içində yox, ondan sonra işləyir.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Script-dən setTimeout(0) və rAF: sabit sıra yoxdur">
            Script-dən yan-yana çağırılanda hansının əvvəl işləyəcəyi növbəti frame-in nə qədər tez gələcəyindən
            asılıdır. Headless Edge 10 run-un hamısında timeout-u əvvəl çap etdi, amma real tab-da frame başlamaq
            üzrədirsə, rAF qalib gələ bilər. Bu sıraya heç vaxt güvənmə.
          </Trap>
          <Trap title="rAF-da layout oxumaq yenə də onu məcbur edə bilər">
            rAF layout-dan əvvəl işləyir, ona görə eyni callback-də yazıdan sonra oxuma layout-u elə orada məcbur
            edir. Əvvəl oxu, ya da ResizeObserver-də və ya növbəti frame-də oxu.
          </Trap>
          <Trap title="Gizli tab-lar frame almır">
            Arxa fondakı tab-lar rAF çağırmağı tamamilə dayandırır və timer-ləri yavaşladır. rAF ilə idarə olunan
            animasiya dayanır; işləməyə davam etməli olan məntiq orada yaşamamalıdır.
          </Trap>
          <Trap title="Konsol nəyi göstərir">
            Göstərilən hər sıra headless Edge-də on run boyu dəyişmədi. Real timestamp-lər dəyişir (orada yüklənmədən
            sonrakı ilk frame-lər yüzlərlə ms ara ilə gəlirdi), ona görə nümunə fərq çap etmək əvəzinə iki rAF
            callback-inin eyni timestamp alıb-almadığını yazır. 16.7 ms ölçmə yox, 60 Hz büdcəsidir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.html"
            question="A timer və rAF istəyir; B A-nın yanında istənilib. Log-lar hansı sıra ilə çıxır?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="A və B eyni frame-in rAF siyahısındadır. Timer və C A zamanı queue-ya düşür: timer task-dır və frame-dən dərhal sonra işləyir; C isə təxminən 16.7 ms uzaqdakı növbəti frame-in siyahısındadır."
          />
          <Quiz
            filename="predict.html"
            question="rAF-ın içində: yaz, oxu, yaz. Nə çap olunur və trace neçə forced layout göstərir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="rAF frame-in layout-undan əvvəl işləyir, ona görə yazıdan dərhal sonra offsetWidth-i oxumaq layout-u elə orada məcbur edir. İkinci yazını frame özü layout edir, ona görə növbəti frame-dəki oxuma pulsuzdur."
          />
          <Quiz
            filename="predict.html"
            question="rAF 1 ikinci log-dan əvvəl await edir. O log harada çıxır?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="await null rAF 1-in qalanını microtask kimi planlaşdırır, microtask-lar isə callback qayıdan kimi, rAF 2-dən əvvəl boşalır. ResizeObserver yalnız layout-dan sonra işləyir, o da bütün rAF callback-lərindən sonra gəlir."
          />
        </div>
      </Section>
    </Article>
  )
}
