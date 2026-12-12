import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Layout thrashing". Technical terms (layout, forced layout, style, paint, frame, trace,
 * offsetWidth, getComputedStyle, requestAnimationFrame, stale…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Üç bar, bir dəfə layout olunub',
    caption:
      "Üç tam enli bar. Ölçmə başlamazdan əvvəl document.body.offsetWidth-i oxumaq brauzeri səhifəni bir dəfə layout etməyə məcbur edir, ona görə mark('start') işləyəndə layout təmizdir.",
  },
  {
    title: 'Yazı layout-u yalnız stale kimi işarələyir',
    caption:
      'style.width-i dəyişmək heç nəyi layout etmir. Brauzer style və layout-u stale kimi işarələyib davam edir, onları növbəti paint-dən düz əvvəl bir dəfə yeniləməyi planlaşdırır.',
  },
  {
    title: 'Oxuma gözləyə bilməz',
    caption:
      'offsetWidth real eni indi qaytarmalıdır, əlindəki layout isə stale-dir. Ona görə brauzer style-ı yenidən hesablayır və layout-u sinxron, sənin script-inin ortasında işlədir. Bu, forced layout-dur.',
  },
  {
    title: 'Yaz, oxu, yenə',
    caption:
      'İkinci bar: yazı layout-u yenə stale edir, dərhal sonrakı oxuma isə ikinci tam layout-u məcbur edir. Birincinin işi artıq köhnəlib.',
  },
  {
    title: 'Üç oxuma, üç layout',
    caption:
      'Üçüncü bar üçün də eyni. Hər yazı–oxuma cütü bir layout-a başa gəlir, yəni loop O(n) layout edir. 300 sətirlə bir task-da 300 layout olardı: bu, layout thrashing-dir.',
  },
  {
    title: 'Əvvəl oxumalar: layout təmizdir',
    caption:
      'Qruplaşdırılmış variant əvvəlcə üç eni də oxuyur. Son forced layout-dan bəri heç nə yazılmayıb, ona görə hər cavab artıq mövcud layout-dan gəlir. Yeni iş yoxdur.',
  },
  {
    title: 'Sonra bütün yazılar',
    caption:
      'Ardıcıl üç yazı. Hər biri layout-u stale edir, amma stale sayğac deyil, bayraqdır: arada oxuma olmadıqca üç yazı birindən baha deyil.',
  },
  {
    title: 'Bütün yazılardan sonra bir oxuma',
    caption:
      'İndi qəsdən bir oxuma. Layout stale-dir, ona görə bu oxuma bir layout məcbur edir və həmin tək layout qruplaşdırılmış üç yazının hamısını birdən əhatə edir. bars[2]-nin eni 200 px-dir.',
  },
  {
    title: 'Trace bunu sayır',
    caption:
      'Layout ×4: üçünü loop-un içindəki oxumalar, birini batch-dən sonrakı oxuma məcbur edib. Yuxarıdakı qruplaşdırılmış oxumalar heç nəyi məcbur etmədi.',
  },
  {
    title: 'Hamısını oxu, sonra yaz',
    caption:
      'O son oxuma olmasa, heç kim gözləmir: növbəti frame bütün qruplaşdırılmış yazılar üçün style, layout, paint və composite-i bir dəfə işlədir. Oxumaları yazılardan əvvəl qoy; component-lər arasında yazıları requestAnimationFrame-ə qoy.',
  },
]

export const legend = ['yazı: layout stale', 'forced layout', 'frame-də işləyən mərhələ', 'təmiz layout-dan oxuma', 'boş']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Brauzer layout məsələsində qəsdən tənbəldir. Style yazısı heç nəyi yerindən tərpətmir: o, <Term>stale</Term>{' '}
          bayrağını qoyur, real iş isə növbəti frame-i gözləyir; orada bir layout sonuncudan bəri edilən bütün
          dəyişikliklərin haqqını ödəyir. <Code>offsetWidth</Code>, <Code>getBoundingClientRect()</Code> və ya{' '}
          <Code>scrollTop</Code> kimi <Term>layout oxuması</Term> bu razılaşmanı pozur: ona doğru cavab indi lazımdır,
          ona görə layout stale-dirsə, brauzer onu sinxron, sənin script-inin içində işlədir. Bu,{' '}
          <Term>forced layout</Term>-dur. Loop-da yazı və oxumanı növbələşdir, hər iterasiya üçün bir tam layout
          ödəyəcəksən: <Term>layout thrashing</Term>.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="Yazı">
            box-ları tərpədə bilən istənilən dəyişiklik: <Code>style.width</Code>, class dəyişmək, node əlavə etmək.
            Özlüyündə ucuzdur; layout-u sadəcə stale kimi işarələyir.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Forced layout">
            layout stale olanda edilən layout oxuması. Trace hər birini ona səbəb olan script sətri ilə göstərir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Pulsuz oxuma">
            layout təmiz olanda edilən layout oxuması. Saxlanmış geometriyanı qaytarır və əlavə heç nəyə başa gəlmir.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Frame layout-u">
            normal yol: paint-dən düz əvvəl, sonuncu layout-dan bəri bütün yazıları əhatə edən bir layout.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Yazı layout-u stale edir; özü heç vaxt layout işlətmir.',
            'Layout oxuması layout-u yalnız nəsə stale olanda sinxron işlədir. Təmiz layout-dan oxumalar pulsuzdur.',
            'Stale sayğac deyil, bayraqdır: ardıcıl istənilən sayda yazı bir layout-a başa gəlir.',
            'Lazım olan hər şeyi əvvəl oxu, sonra hər şeyi yaz. Bir batch, bir layout.',
            'Component-lər arasında oxumaları bir yerə yığ, yazıları requestAnimationFrame-də tətbiq et ki, heç bir yazı başqasının oxumaları arasına düşməsin.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Loop-da əvvəl oxu, sonra yaz yenə də thrashing-dir">
            Hər iterasiya yazmazdan əvvəl oxuyur, amma növbəti iterasiyanın oxuması bunun yazısından sonra gəlir.
            Bütün loop boyu yenə yaz, oxu, yaz, oxu alınır. Oxumaları ayrıca loop-a çıxar.
          </Trap>
          <Trap title="Hər yazı layout-u stale etmir">
            <Code>color</Code>, <Code>background</Code> və artıq mövcud <Code>transform</Code>-un yeni dəyəri yeni
            style tələb edir, amma yeni geometriya yox, ona görə onlardan sonra oxuma yalnız style-ı yenidən
            hesablayır. Width, height, margin-lər, font-lar və məzmun isə layout-u stale edir.
          </Trap>
          <Trap title="getComputedStyle da oxumadır">
            Rəngi soruşmaq yalnız style-ı yeniləyir. <Code>width</Code> kimi geometriya dəyərini soruşmaq isə layout-u
            məcbur edir, eynilə <Code>offsetWidth</Code> kimi.
          </Trap>
          <Trap title="Trace nəyi göstərir">
            Nümunə headless Edge-də <Code>--trace</Code> ilə işləyir. İki mark arasındakı hər şey sinxrondur,
            ona görə saylar hər run-da eyni idi; frame gözləyən variant isə hər dəfə fərqli Layout sayı verirdi.
            Səhifənin ilk layout-u <Code>mark('start')</Code>-dan əvvəl baş verir, ona görə sayılmır.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.html"
            question="Hər iterasiya əvvəl oxuyur, sonra yazır. Neçə forced layout olacaq?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Birinci oxuma layout-u təmiz tapır (warm-up səhifəni artıq layout edib), ona görə pulsuzdur. İkinci və üçüncü oxuma hər biri əvvəlki iterasiyanın yazısından sonra gəlir və hər biri bir layout məcbur edir."
          />
          <Quiz
            filename="predict.html"
            question="Loop rəng yazır, sonra offsetWidth oxuyur. Nə çap olunur və neçə forced layout olur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Rəng dəyişikliyi yeni style tələb edir, amma heç bir box-u tərpədə bilməz, ona görə layout heç vaxt stale olmur. Hər oxuma style-ı yenidən hesablayır və saxlanmış eni qaytarır: 800 çıxılsın iki 8 px body margin."
          />
          <Quiz
            filename="predict.html"
            question="Hər iki loop width yazır, sonra getComputedStyle çağırır. Hansı oxumalar layout-u məcbur edir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="color geometriyadan asılı deyil, ona görə birinci loop yalnız style-ı yenidən hesablayır. width istifadə olunan piksel dəyərinə çevrilir, bunun üçün layout lazımdır, ona görə ikinci loop-dakı hər oxuma bir layout məcbur edir; onlardan birincisi birinci loop-un yazılarını da əhatə edir."
          />
        </div>
      </Section>
    </Article>
  )
}
