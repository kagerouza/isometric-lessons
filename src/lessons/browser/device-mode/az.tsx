import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Device mode and its limits". Technical terms (device mode, viewport, pixel ratio, DPR, srcset,
 * media query, touch, pointer, user-agent, preset, throttling…) and code stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Device mode: telefon ölçülü viewport',
    caption: 'Device toolbar (telefon ikonu, Ctrl+Shift+M) bu tab üçün width, pixel ratio və mobile flag-i təyin edir. Burada: 375 px en, mobile, kiçik telefon kimi.',
  },
  {
    title: 'Viewport tag-i yoxdur: 981 px-lik səhifə',
    caption: 'Mobil brauzer viewport tag-i olmayan səhifənin desktop üçün qurulduğunu fərz edir, onu təxminən 980 px enində yerləşdirir, sonra kiçildir. innerWidth 981 deyir: telefon breakpoint-lərin heç vaxt uyğun gəlmir.',
  },
  {
    title: 'width=device-width',
    caption: 'meta.html-də tag var. İndi layout viewport cihazın enidir, 375 px, və @media (max-width: 600px) nəzərdə tutduğun mənanı verir. Device mode itkin tag-i görməyin ən tez yoludur.',
  },
  {
    title: 'Pixel ratio 1: 1x şəkil',
    caption: 'srcset iki fayl sadalayır və seçimi brauzerə buraxır. currentSrc onun həqiqətən seçdiyidir, Network panelinin göstərdiyi URL-in eynisi. Ratio 1-də logo-1x.svg-dir.',
  },
  {
    title: 'Pixel ratio 2: 2x şəkil',
    caption: 'Ratio-nu əksər telefonlardakı kimi 2 et və reload et: devicePixelRatio 2-dir və brauzer logo-2x.svg-ni seçir. Retina ekranı olmadan retina şəklini belə yoxlayırsan.',
  },
  {
    title: 'Kiçik, amma yenə siçan',
    caption: 'Dar viewport pointer-i barmağa çevirmir. (pointer: coarse) hələ də false-dur, ona görə touch üçün tap target-ləri böyüdən CSS hələ tətbiq olunmur.',
  },
  {
    title: 'Touch pointer-i coarse edir',
    caption: 'Device mode telefon preset-i ilə touch-u açır (burada ayrıca açılıb). Reload-dan sonra (pointer: coarse) uyğun gəlir və siçan kursoru touch event-ləri göndərən dairəyə çevrilir.',
  },
  {
    title: 'UA string-i iPhone deyir',
    caption: 'iPhone preset-ini seçmək user-agent string-ini də dəyişir. navigator.userAgent indi iPhone deyir, ona görə string-i sniff edən hər kod buna inanır.',
  },
  {
    title: 'Engine yenə Chromium-dur',
    caption: 'GestureEvent yalnız Safari-də var və hələ də yoxdur. Device mode engine-i yox, ölçüləri və string-ləri dəyişir: Safari-nin CSS-i, real touch, real GPU və real şəbəkə üçün real telefon lazımdır.',
  },
]

export const legend = ['indi işdədir', 'sakit duran fayl və ya ayar', 'səhifənin işlətdiyi', 'telefon üçün yanlış, itkin', 'seçilməyib, söndürülüb']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>Device mode</Term> telefonu işə salmır. O, desktop Chromium-a fərqli rəqəmlər bildirməyi deyir: daha dar
          viewport, daha yüksək pixel ratio, coarse pointer, başqa user-agent string-i, daha yavaş CPU və şəbəkə. Bu
          rəqəmlərdən asılı olan hər şey (media query-lər, srcset, viewport tag-i, <Code>innerWidth</Code> oxuyan kod)
          telefondakı kimi davranır. Engine-dən, hardware-dən və ya real şəbəkədən asılı olan heç nə dəyişmir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="Viewport və mobile">
            width, height və mobile flag-i. Mobile açıq olanda viewport tag-i olmayan səhifə telefonlardakı kimi təxminən
            980 px enində yerləşdirilir.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Pixel ratio">
            srcset, image-set() və resolution media query-lərinin oxuduğu devicePixelRatio.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Touch">
            pointer: coarse, hover: none və siçan event-ləri əvəzinə touch event-ləri. Preset-lər onu telefonla birlikdə
            açır; kursor dairəyə çevrilir.
          </KeyItem>
          <KeyItem swatch="bg-neutral" name="UA və throttling">
            user-agent string-i və client hint-lər, üstəlik CPU və şəbəkə throttling-i. Kodun nə gördüyünü və nə qədər
            tez işlədiyini dəyişir, hansı brauzer olduğunu yox.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Device toolbar-ı oxumaq">
        <p>
          Preset və ya Responsive seç, sonra layout-un sındığı eni tapmaq üçün kənarları dart; səhifənin üstündəki zolaq
          media query breakpoint-lərini göstərir (üç nöqtəli menyu → Show media queries), birinə klik edib ona keçə
          bilərsən. Toolbar-da DPR-ı dəyiş və srcset-in hansı şəkli seçdiyini görmək üçün reload et: Network paneli də,{' '}
          <Code>img.currentSrc</Code> da onu adlandırır. Buradakı throttling Network panelindəki ilə eynidir; yavaş
          bağlantının səhifəni necə uzatdığı Debugging kursunun{' '}
          <LessonLink course="debug" slug="network-waterfall">
            network waterfall
          </LessonLink>{' '}
          dərsindədir. Nəsə yalnız real telefonda sınırsa, onu qoş: Android-də Chrome USB ilə <Code>chrome://inspect</Code>{' '}
          vasitəsilə, iOS-da Safari Mac-dən Safari-nin Develop menyusu ilə.
        </p>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Hər səhifəyə <meta name="viewport" content="width=device-width"> lazımdır; telefon preset-li device mode onun itkin olduğunu göstərir.',
            'DPR, touch və ya UA-nı dəyişəndən sonra reload et: şəkillər, media query listener-ləri və UA yoxlamaları çox vaxt yalnız bir dəfə, load-da işləyir.',
            'Touch layout-larını sadəcə dar pəncərə ilə yox, touch açıq yoxla: pointer və hover media query-ləri ondan asılıdır.',
            'Device mode-u layout, şəkillər və media query-lər üçün işlət; Safari, touch hissi, scroll, klaviatura, performance və şəbəkə üçün real telefon işlət.',
            'Sürəti qiymətləndirəndə CPU və şəbəkəni throttle et: desktop-un orta səviyyəli telefondan dəfələrlə sürətlidir.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Heç vaxt tətbiq olunmayan mobil CSS">
            Viewport tag-i olmadan telefon səhifəni 980 px enində yerləşdirir, ona görə{' '}
            <Code>@media (max-width: 600px)</Code> heç vaxt uyğun gəlmir (quiz 3). Dar desktop pəncərəsi bunu göstərmir:
            onun mobile flag-i yoxdur. Yalnız mobile açıq device mode və ya real telefon göstərir.
          </Trap>
          <Trap title="iPhone preset-i Safari deyil">
            O, UA string-ini dəyişir; engine Chromium qalır. Yalnız Safari-də olan API-lər yenə yoxdur, Safari bug-ları
            görünmür, font-lar, form control-ları, scroll bounce və ekran klaviaturası desktop Chrome kimi görünür. Real
            iPhone və ya Mac-də Safari-nin Responsive Design Mode-unu işlət.
          </Trap>
          <Trap title="srcset lazım olan pikselə görə seçir">
            Width descriptor-larla brauzer slot-un enini pixel ratio-ya vurur: 375 px × 2 750 piksel tələb edir, ona görə
            quiz 1 800w faylını seçir. Hansı ölçüləri generasiya edəcəyinə qərar verməzdən əvvəl DPR 1, 2 və 3-də yoxla.
          </Trap>
          <Trap title="Console-un göstərdiyi">
            Nümunə localhost:5300-də xidmət olunan kiçik saytdır və headless Edge-də açılır. <Code>page.emulate()</Code>{' '}
            device toolbar-ın çağırışlarını edir: width, mobile və DPR üçün <Code>Emulation.setDeviceMetricsOverride</Code>,
            touch üçün <Code>Emulation.setTouchEmulationEnabled</Code> və UA üçün{' '}
            <Code>Emulation.setUserAgentOverride</Code>. Burada yalnız Chromium işləyir, ona görə çap olunanların heç biri
            Safari-nin output-u deyil; bu Edge tag-siz səhifə üçün spec-in təklif etdiyi 980 yerinə 981 bildirir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Hero sizes=100vw ilə 400w və 800w faylları sadalayır. DPR 2-də 375 px-lik telefon hansını yükləyir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Slot ratio 2-də 375 CSS pikseldir, ona görə 750 device pikseli lazımdır. 400w bulanıq olardı, ona görə brauzer 800w faylını götürür."
          />
          <Quiz
            filename="predict.js"
            question="(hover: none) desktop-da və device mode touch-u açandan sonra uyğun gəlirmi?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Desktop-da əsas pointer hover edə bilən siçandır. Touch emulation ilə əsas pointer barmaqdır, ona görə hover: none uyğun gəlir və onun içindəki rule-lar :hover-in yerinə tətbiq olunur."
          />
          <Quiz
            filename="predict.js"
            question="Bu PR-ı təsdiq edərdinmi? Uzun menyunu telefonlarda max-width query ilə gizlədir; səhifədə viewport tag-i yoxdur."
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Xeyr. Viewport tag-i olmadan telefon burada səhifəni 981 px enində yerləşdirir, ona görə max-width: 600px query-si heç vaxt uyğun gəlmir və menyu qalır. Əvvəl viewport tag-ini əlavə et, sonra device mode-da yenidən yoxla."
          />
        </div>
      </Section>
    </Article>
  )
}
