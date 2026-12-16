import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Lifecycle and cleanup". Technical terms (lifecycle, hook, mount, unmount, setup, listener,
 * window, render, effect, KeepAlive, instance…) and code stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Hook-lar setup-da qeydə alınır',
    caption:
      'onMounted və onUnmounted hələ heç nə işlətmir. Setup zamanı çağırılanda onlar component instance-ında callback saxlayır, Vue onu həyatının həmin anında çağırır.',
  },
  {
    title: 'İki widget: biri leaky, biri təmiz',
    caption:
      'App A və B-ni v-if içində render edir. Hər ikisi mount olanda resize listener əlavə edir. Yalnız clean prop-u alan B unmount olanda onu silir.',
  },
  {
    title: 'Əvvəl child-lar mount olur',
    caption:
      'mount bütün tree-ni render edir, yerləşdirir, sonra mounted hook-larını içəridən çölə işlədir: A, B, sonra app. Parent-in onMounted-u işləyəndə child-ları artıq DOM-dadır.',
  },
  {
    title: 'Hər iki widget resize eşidir',
    caption:
      'Listener-lər Vue-nun içində yox, window-da yaşayır. Vue onlardan xəbərsizdir: kimsə eyni funksiya ilə removeEventListener çağırana qədər qalırlar.',
  },
  {
    title: 'Widget-ləri gizlət',
    caption: 'on = false. v-if div-i və hər iki widget-i növbəti tick-də, app-in render-i yenidən işləyəndə siləcək.',
  },
  {
    title: 'Unmounted hook-ları işləyir',
    caption:
      'Render yenidən işləyir, v-if branch-i yoxdur və Vue A və B-ni unmount edir: DOM-ları silinir, effect-ləri dayandırılır, sonra hər onUnmounted callback-i işləyir.',
  },
  {
    title: 'B təmizləyir, A yox',
    caption:
      'B-nin onUnmounted-u əlavə etdiyi eyni onResize-ı silir, ona görə onun listener-i yox olur. A-nın onUnmounted-u yalnız log edir. Vue A-nın öz effect-lərini dayandırdı; window listener-i heç vaxt Vue-nun dayandıracağı şey deyildi.',
  },
  {
    title: 'Ekranda heç nə yoxdur',
    caption: 'html() yalnız <!--v-if--> göstərir: nə div var, nə widget. Səhifə və Vue üçün A yoxdur.',
  },
  {
    title: 'A hələ də işləyir',
    caption:
      'resize() A resize çap edir. Listener hələ də A-nın onResize-ına baxır, o da A-nın props-unu oxuyur, ona görə unmount olunmuş instance garbage collect də oluna bilmir. B susur.',
  },
  {
    title: 'Hər dəfə, həmişəlik',
    caption:
      'Hər resize A-nı yenidən işlədir. Onu on dəfə mount və unmount et, on handler işləyəcək. onMounted-un Vue-dan kənarda başlatdığı hər şeyi onUnmounted-da geri al: listener-lər, timer-lər, socket-lər, observer-lər.',
  },
]

export const legend = ['indi işləyir', 'mount olunub, sakit listener', 'təmizləndi, düzəliş', 'leak, boşuna işləyir', 'unmount olunub, yoxdur']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Component instance yaradılır, <Code>setup</Code>-ı işlədir, render olunur, DOM-a yerləşdirilir (
          <Term>mounted</Term>), data-sı dəyişdikcə yenidən render olunur (<Term>updated</Term>) və axırda silinir (
          <Term>unmounted</Term>). Lifecycle hook-ları bu anlar üçün callback qeydə alır. Unmount-da Vue özünün
          yaratdığı hər şeyi təmizləyir: DOM, render effect, setup-da yaradılan watcher-lər və computed-lər. Vue-dan
          kənarda sənin başlatdığını təmizləyə bilməz. React-in useEffect cleanup-ı eyni müqavilədir; Vue-da başlanğıc
          və təmizlik iki ayrı hook-dur.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="İçəridən çölə">
            child-lar parent-dən əvvəl mount olur, ona görə parent-in <Code>onMounted</Code>-u tam subtree görür.
            Unmount parent-dən başlayır (<Code>onBeforeUnmount</Code>) və child-ları getdikdən sonra onunla bitir (
            <Code>onUnmounted</Code>).
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Vue özününkünü təmizləyir">
            DOM, komponentin render effect-i və setup zamanı yaradılan hər watch, watchEffect və computed unmount-da
            dayanır.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Sən özününkünü təmizləyirsən">
            window və document listener-ləri, setInterval, setTimeout, WebSocket-lər, observer-lər və üçüncü tərəf
            widget-lər sən onları geri alana qədər işləyir və instance-ı yaddaşda saxlayır.
          </KeyItem>
          <KeyItem swatch="bg-neutral" name="KeepAlive deaktiv edir">
            saxlanılan komponent gizlədiləndə unmount olunmur: <Code>onDeactivated</Code> işləyir, state-i qalır, geri
            gələndə <Code>onActivated</Code> işləyir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Side effect-ləri onMounted-da başlat və hər birini onUnmounted-da əlavə etdiyin eyni funksiya reference-i ilə geri al.',
            'Handler-i const-da saxla ki, add və remove eyni funksiyanı alsın; remove-dakı inline arrow heç nəyi silmir.',
            'DOM-a setup-da yox, onMounted-da toxun: mount-dan əvvəl hələ element yoxdur.',
            'KeepAlive içində polling və listener-ləri onDeactivated-da dayandır, onActivated-da davam etdir.',
            'Başlat-dayandır cütünü composable-a bük (useEventListener, useInterval) ki, təmizliyi unutmaq mümkün olmasın.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="removeEventListener-də yeni arrow">
            <Code>removeEventListener('keydown', (e) =&gt; …)</Code> heç vaxt əlavə olunmamış tamamilə yeni funksiya
            alır, ona görə heç nə etmir. Orijinal listener qalır.
          </Trap>
          <Trap title="Yalnız naviqasiyadan sonra görünür">
            Bir dəfə yüklədiyin səhifədə leak görünmür. O, single-page app-də istifadəçi bir view-u bir neçə dəfə açıb
            bağlayandan sonra çıxır: handler-lər çoxalır və hər biri köhnə instance-ını saxlayır.
          </Trap>
          <Trap title="await-dən sonra hook-lar">
            <Code>onMounted</Code> setup işləyərkən çağırılmalıdır. Callback və ya timer içində, yaxud adi{' '}
            <Code>setup()</Code>-da <Code>await</Code>-dən sonra cari instance yoxdur və Vue hook-un qeydə alına bilmədiyini
            xəbər verir. <Code>{'<script setup>'}</Code> top-level await-dən sonra instance-ı sənin üçün bərpa edir.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə Node-da real Vue 3.5 ilə, jsdom-un window-u ilə işləyir; resize event-lərini nümunə özü göndərir, real
            brauzer pəncərəsi yoxdur. Quiz-lər main.js-də <Code>import</Code> sətrini buraxır; komponentlər özününkünü
            saxlayır.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bu cleanup-ı approve edərdinmi? Escape basılır, search unmount olunur, Escape yenə basılır. Nə çap olunur?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. onUnmounted removeEventListener-ə heç vaxt əlavə olunmamış yeni arrow function ötürür, ona görə orijinal qalır və unmount-dan sonra close çap olunur. Handler-i const-da saxla, onMounted-da əlavə et və həmin const-u sil."
          />
          <Quiz
            filename="predict.js"
            question="Bir child-ı olan parent mount olunur, sonra bütün app unmount olunur. Hook-lar hansı ardıcıllıqla işləyir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Mount içəridən çölə bitir: əvvəl child. Unmount parent-də onBeforeUnmount ilə başlayır, child-ı unmount edir və parent-in onUnmounted-u ilə bitir."
          />
          <Quiz
            filename="predict.js"
            question="Tab KeepAlive içindədir. Text yazılır, tab gizlədilir və yenidən göstərilir. Nə çap olunur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="KeepAlive instance-ı unmount etmək əvəzinə cache-də saxlayır: deactivated, sonra yenə activated, unmounted isə heç vaxt işləmir. Input-un text-i qalır, çünki eyni instance və eyni DOM-dur."
          />
        </div>
      </Section>
    </Article>
  )
}
