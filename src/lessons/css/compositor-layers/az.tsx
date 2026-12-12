import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Compositor layers". Technical terms (compositor, layer, transform, opacity, will-change,
 * layout, paint, style, frame, trace, texture, GPU, stacking context, containing block…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'İki box, biri promote olunub',
    caption:
      'İki eyni box. will-change: transform brauzerə fast-ın tərpənmək üzrə olduğunu deyir, ona görə brauzer fast-a əvvəlcədən öz compositor layer-ini verir: ayrıca paint olunmuş texture.',
  },
  {
    title: 'Layout təmizdir',
    caption:
      "Warm-up oxuması səhifəni mark('start')-dan əvvəl layout edir. Hər iki box offsetLeft 8-dədir: body-nin default margin-i.",
  },
  {
    title: 'transform: style, sonra compositor',
    caption:
      'transform layout box-u heç vaxt dəyişmir, ona görə layout-un yenidən edəcəyi iş yoxdur, fast isə artıq öz layer-ində paint olunub. Frame-də compositor sadəcə həmin layer-i 10 px sağda çəkir.',
  },
  {
    title: 'offsetLeft transform-u nəzərə almır',
    caption:
      'offsetLeft-i oxumaq təzə style tələb edir, ona görə style yenidən hesablanır, amma layout hələ etibarlıdır: forced layout yoxdur. Cavab 8-dir. offsetLeft layout box-u göstərir, transform isə onu tərpətmir.',
  },
  {
    title: 'left: layout stale-dir',
    caption:
      'left layout property-sidir. slow-u 10 px sürüşdürmək onun box-unun yerini dəyişir, ona görə style və layout hər ikisi stale kimi işarələnir.',
  },
  {
    title: 'slow-u oxumaq layout-u məcbur edir',
    caption:
      'slow-un offsetLeft-inə yeni mövqe lazımdır, layout isə stale-dir, ona görə brauzer səhifəni elə indi layout edir. offsetLeft 18-dir: 8 px margin üstəgəl left: 10px.',
  },
  {
    title: 'Daha iki dövrə',
    caption:
      'x = 20, sonra 30. Hər dəfə fast yalnız bir style hesablamasına başa gəlir; slow isə style hesablaması və tam layout-a. fast yenə 8, slow 28 və 38 göstərir.',
  },
  {
    title: 'Trace razılaşır',
    caption:
      'RecalcStyle ×6: hər oxumaya təzə style lazım idi. Layout ×3 və hər forced layout loop-un sonundakı slow oxumasından gəlir. fast-ın üç oxuması heç birini məcbur etmədi.',
  },
  {
    title: 'Frame-də: paint və composite',
    caption:
      'Trace sinxrondur, ona görə paint-i göstərə bilmir. Frame-də slow-u left ilə tərpətmək layout-u yenidən işlədir və onu repaint edir; fast-ın layer-i isə təkrar istifadə olunur və sadəcə yeni yerdə composite olunur.',
  },
  {
    title: 'Layer yaddaş tələb edir',
    caption:
      'Hər layer GPU yaddaşında bir texture-dur: təxminən width × height × 4 bayt, yəni burada 80 × 80 × 4 ≈ 25 KB, tam ekran layer üçün isə megabaytlar. Tərpənəcək şeyi promote et, sonra will-change-i sil.',
  },
]

export const legend = ['bu addımın dəyişikliyi', 'öz layer · compositor', 'ötürülən mərhələ', 'məcburi və ya baha iş', 'adi box']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Brauzer səhifəni bir və ya bir neçə <Term>compositor layer</Term>-ə paint edir: compositor-un son frame-də
          üst-üstə qoyduğu, adətən GPU-da və main thread-dən kənarda işlənən yastı texture-lar. Bütöv layer-i tərpətmək
          və ya şəffaflaşdırmaq ucuzdur: compositor eyni texture-u yeni yerdə və ya yeni alpha ilə çəkir. Artıq öz
          layer-i olan elementdə <Code>transform</Code> və ya <Code>opacity</Code> dəyişikliyinə yeni style-dan başqa
          heç nə lazım deyil: layout yox, çünki layout box tərpənmir; paint yox, çünki layer-in içindəki piksellər
          dəyişmir. <Code>left</Code>, <Code>width</Code> və <Code>margin</Code> isə layout box-u tərpədir, ona görə
          layer olsa da, olmasa da layout və repaint-ə başa gəlir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Öz layer">
            <Code>will-change: transform</Code> və ya <Code>opacity</Code>, işləyən transform və ya opacity
            animasiyası, 3D transform-lar, <Code>video</Code> və <Code>canvas</Code>, həmçinin başqa cür layer-in
            üstündə paint olunmalı olan hər şey promote olunur.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Ötürülən">
            promote olunmuş elementdə transform və ya opacity dəyişikliyi üçün layout və paint. Trace onun oxumaları
            üçün forced layout göstərmir.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Qiymət">
            hər layer təxminən width × height × 4 bayt (üstəgəl DPR²) ölçüsündə texture-dur, üstəlik onu sinxron
            saxlamaq işi.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'transform və opacity heç vaxt layout-u dəyişmir; promote olunmuş elementdə paint-i də ötürür.',
            'offsetLeft, offsetTop və offsetWidth layout box-u göstərir və transform-ları nəzərə almır. getBoundingClientRect() onları daxil edir.',
            'will-change: transform elementi əvvəlcədən promote edir, ona görə animasiyanın ilk frame-i layer yaratmağın haqqını ödəmir.',
            'Layer layout property-lərini ucuzlaşdırmır: promote olunmuş elementdə left-i animasiya etmək yenə hər frame layout edir.',
            'Nəsə tərpənməzdən düz əvvəl promote et, sonra will-change-i sil. Yüzlərlə layer yaddaşa və composite vaxtına başa gəlir.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="will-change olmadan ilk transform pulsuz deyil">
            Heç bir transform-dan hansısa transform-a keçid elementi stacking context və containing block edir,
            Chromium bunun üçün bir dəfə layout edir. Ondan sonra dəyəri dəyişmək yalnız style tələb edir.{' '}
            <Code>will-change: transform</Code> ilə bu qiymət əvvəlcədən ödənir.
          </Trap>
          <Trap title="will-change stacking-i dəyişir">
            <Code>will-change: transform</Code> hələ heç bir transform tətbiq olunmamış stacking context və fixed
            uşaqlar üçün containing block yaradır. <Code>position: fixed</Code> uşaq artıq viewport-a bağlı qalmır.
          </Trap>
          <Trap title="Layer partlayışı">
            Promote olunmuş layer-in üstündə paint olunan box-a da öz layer-i lazım ola bilər, ona görə siyahının
            altındakı bir <Code>will-change</Code> çoxlu qonşunu promote edə bilər. DevTools-un Layers paneli hər
            layer-i və onun yaddaşını göstərir.
          </Trap>
          <Trap title="Trace nəyi göstərə bilər, nəyi yox">
            Nümunə yalnız sinxron işi ölçür, o da hər run-da eynidir: style hesablamaları və forced layout-lar. Paint
            və composite frame-lərdə baş verir və headless Edge-də onların sayı run-dan run-a dəyişirdi, ona görə
            buradakı paint və layer iddiaları konsol çıxışı yox, izahdır.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.html"
            question="will-change yoxdur. Üç transform, hər birindən sonra oxuma. Nə çap olunur və neçə forced layout olur?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Birinci transform box-u transform olunmuş elementə (stacking context və containing block) çevirir, bunun üçün bir layout lazımdır və onu birinci oxuma məcbur edir. Sonrakı ikisi yalnız transform-un dəyərini dəyişir: style, layout yox. offsetLeft hər dəfə transform-u nəzərə almır."
          />
          <Quiz
            filename="predict.html"
            question="Box will-change: transform ilə promote olunub, amma loop onu left ilə tərpədir. Neçə forced layout olur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Layer transform və opacity dəyişiklikləri üçün paint-ə qənaət edir, layout-a yox. left layout box-u tərpədir, ona görə yazıdan sonrakı hər oxuma layer olsa da, olmasa da layout-u məcbur edir."
          />
          <Quiz
            filename="predict.html"
            question="translateX(50px)-dən sonra offsetLeft və getBoundingClientRect().left nə deyir və layout məcbur olunurmu?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="offsetLeft layout mövqeyidir (8 px body margin), transform onu heç vaxt dəyişmir. getBoundingClientRect() transform-ları tətbiq edir, ona görə 8 + 50 göstərir. Heç bir oxumaya yeni layout lazım olmadı: transform yalnız style-ı stale etdi."
          />
        </div>
      </Section>
    </Article>
  )
}
