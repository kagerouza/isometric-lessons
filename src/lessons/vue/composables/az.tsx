import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Composables". Technical terms (composable, ref, setup, hook, module, render, mount, unmount…)
 * and code stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Module səviyyəsində yaradılan ref',
    caption:
      'shared = ref(0) fayl ilk dəfə import olunanda bir dəfə işləyir. O heç bir komponentə aid deyil. Onu qaytaran hər funksiya məhz bu ref-i paylayır.',
  },
  {
    title: 'useShared eyni ref-i qaytarır',
    caption:
      'a1 və a2 setup-da useShared() çağırır. Hər ikisi kopya yox, module-un ref-ini alır. Kənar state qaytaran composable adı nə desə də ortaq state-dir.',
  },
  {
    title: 'useCounter hər çağırışda ref yaradır',
    caption:
      'Ref funksiyanın içində yaradılır, ona görə hər çağırış yenisini düzəldir. b1 və b2 hər biri setup işlədir, useCounter çağırır və öz count-unu alır.',
  },
  {
    title: 'Hook-lar çağırana bağlanır',
    caption:
      'Composable içində onUnmounted həmin an setup-ı işləyən komponentdə qeyd olunur. Ona görə composable-lar setup-da, sinxron, istənilən await-dən əvvəl çağırılmalıdır.',
  },
  {
    title: 'Dörd düymə, hamısı 0',
    caption: 'App mount olunur və hər komponent öz count-unu render edir. İndiyə qədər heç nə a1 və a2-nin bir-birinə bağlı olduğunu demir.',
  },
  {
    title: 'a1-ə kliklə, a2 də dəyişir',
    caption:
      'Klik shared-i 1 edir. a1 də, a2 də render zamanı həmin ref-i oxuyur, ona görə ikisi də yenidən render olunur. İki komponent ayrıca saymalı idisə, bug budur.',
  },
  {
    title: 'b1-ə kliklə, yalnız b1 dəyişir',
    caption: 'b1-in count-u öz ref-idir. b2 onu heç oxumayıb, ona görə 0-da qalır. “Composable” adətən bunu deməkdir: məntiq ortaqdır, state yox.',
  },
  {
    title: 'Unmount hər cleanup-ı işlədir',
    caption:
      'app.unmount() bütün komponentləri unmount edir. Hər biri öz useCounter çağırışının qeyd etdiyi hook-u işlədir, əvvəl b1, sonra b2. Onların ref-ləri də onlarla gedir.',
  },
  {
    title: 'Module state app-dan uzun yaşayır',
    caption:
      'shared hələ də 1-dir: o heç vaxt app-a aid olmayıb. Yeni app mount et, 1-dən başlayacaq. Server-də hər request-in app-ı onu bölüşərdi və bir istifadəçinin data-sı başqasının səhifəsinə sızardı.',
  },
]

export const legend = ['indi işləyir', 'sakit duran state', 'lazım olduğu kimi yeniləndi, təmizləndi', 'başqası dəyişdi, app-dan uzun yaşadı', 'unmount olunub, yoxdur']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>Composable</Term> sadəcə <Code>setup</Code>-da çağırdığın funksiyadır. Vue ona xüsusi heç nə vermir: iki
          komponentin state bölüşüb-bölüşməməsi yalnız <Code>ref</Code>-in <em>harada</em> yaradıldığından asılıdır.
          Funksiyanın içində hər çağırış yenisini yaradır. Kənarda, module səviyyəsində, fayl yüklənəndə bir dənə yaradır
          və hər çağıran həmin ref-i alır. İçində çağırılan lifecycle hook-ları həmin an <Code>setup</Code>-ı işləyən
          komponentə bağlanır. Bu React custom hook-una göründüyündən yaxındır, çağırış ardıcıllığı qaydaları olmadan:{' '}
          <Code>setup</Code> hər render-də yox, bir dəfə işləyir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Funksiyanın içində">
            hər çağırışa bir ref, deməli hər komponentə bir. İstədiyin default budur.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Funksiyanın kənarında">
            bütün səhifəyə bir ref, hər çağıran bölüşür və app unmount olandan sonra da qalır. Qəsdən faydalı, təsadüfən
            bug, server-də isə data sızması.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Hook-lar çağıranın ardınca gedir">
            composable içindəki <Code>onMounted</Code>, <Code>onUnmounted</Code> və <Code>watch</Code> onu çağıran
            komponentə aiddir və onunla birlikdə dayanır.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Ref-ləri qaytar">
            ref-lərin özünü qaytar. <Code>x.value</Code> və ya spread heç vaxt dəyişməyən rəqəm qaytarır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Komponentə aid state-i composable funksiyasının içində yarat, heç vaxt yanında, module səviyyəsində yox.',
            'State həqiqətən ortaq olmalıdırsa, bunu adda və sənəddə de, və ya server-də də təhlükəsiz olan Pinia store işlət (növbəti dərs).',
            'Composable-ları setup-da sinxron, istənilən await-dən əvvəl çağır ki, hook və watcher-ləri hansı komponentə aid olduqlarını bilsin.',
            '.value və ya spread yox, ref-ləri (və ya reactive object-in toRefs-ini) qaytar.',
            'Arqument kimi ref və ya getter qəbul et və onları watcher içində toValue() ilə oxu ki, composable dəyişiklikləri izləsin.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Sağ qalan state">
            Module səviyyəsindəki ref-lər dəyərini mount-lar arasında, bir fayldakı test-lər arasında və server-də
            request-lər arasında saxlayır. Tək keçən, amma başqa test-dən sonra yıxılan test çox vaxt budur.
          </Trap>
          <Trap title="await-dən sonra hook-lar">
            Adi <Code>setup()</Code>-da <Code>await</Code>-dən sonra çağırılan <Code>onUnmounted</Code> cari komponent
            tapmır: Vue xəbərdarlıq edir və hook heç vaxt işləmir. <Code>{'<script setup>'}</Code> komponenti hər
            await-dən sonra bərpa edir, amma paylaşılan kod çox vaxt hər ikisindən çağırılır.
          </Trap>
          <Trap title="Setup-dan kənarda çağırılan">
            Event handler-dən və ya adi module-dan çağırılan composable yaxşı işləyir, amma komponenti yoxdur, ona görə
            hook-ları xəbərdarlıq edir və watcher-ləri heç vaxt dayanmır.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə Node-da real Vue 3.5 ilə, səhifə kimi jsdom ilə işləyir. <Code>click()</Code> checker-in helper-idir:
            klikləyir və bir tick gözləyir, çünki Vue render-ləri toplayır. Quiz-lər <Code>import</Code> sətrini buraxır.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bu composable-ı approve edərdinmi? İki kart onu fərqli id-lərlə çağırır. Nə göstərirlər?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. user module səviyyəsində bir dəfə yaradılır, ona görə hər iki çağırış eyni ref-ə yazır və onu qaytarır. İkinci çağırış birincini üstələyir: hər iki kart user 2 göstərir. const user = ref(null)-u useUser-in içinə köçür."
          />
          <Quiz
            filename="predict.js"
            question="useMouse x və move qaytarır. move(42)-dən sonra x-də nə var?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="x: x.value ref-i yox, 0 rəqəmini qaytarır. move ref-i dəyişir, amma çağıranda yalnız kopya var. x-in özünü qaytar və x.value oxu (template onu özü açır)."
          />
          <Quiz
            filename="predict.js"
            question="useSettings state-ini yalnız ilk çağırışda yaradır. Nə çap olunur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="İlk çağırış reactive object-i module-da saxlayır, ikincisi eynisini qaytarır. header və footer eyni object-dir, ona görə footer dark görür. Belə qəsdən singleton brauzerdə normaldır; server-də isə hər request onu bölüşür."
          />
        </div>
      </Section>
    </Article>
  )
}
