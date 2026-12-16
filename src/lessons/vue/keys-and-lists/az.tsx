import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Keys and lists". Technical terms (key, v-for, index, id, component, instance, state, props,
 * mount, unmount, patch, input, DOM…) and code stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Hər sətir öz state-ini saxlayır',
    caption:
      'open data-da yox, hər Row instance-ının içində yaşayır. Parent-in array-i yalnız adamların kim olduğunu deyir. Hansı instance-ın hansı adamı göstərəcəyini key həll edir.',
  },
  {
    title: 'Üç adam, hər birinin id-si var',
    caption: 'Data üç object-dən ibarət array-dir. Hər birinin mövqeyə yox, adama aid olan sabit id-si var.',
  },
  {
    title: 'Birinci siyahı index-ə görə key-lənir',
    caption:
      ':key="i" Vue-ya deyir ki, 0-cı mövqedəki Row, kimi göstərməsindən asılı olmayaraq, əvvəlki 0-cı Row ilə "eyni sətirdir". Üç instance, key-ləri 0, 1, 2.',
  },
  {
    title: 'İkinci siyahı id-yə görə key-lənir',
    caption:
      ':key="p.id" hər Row instance-ını bir adama bağlayır. Eyni data, eyni komponent, key-ləri 1, 2, 3 olan daha üç instance.',
  },
  {
    title: 'Index siyahısında Ana-nı aç',
    caption: 'Birinci li-yə klik 0 key-li instance-da open-i çevirir. O instance indi Ana (open) göstərir.',
  },
  {
    title: 'Hələlik hər iki siyahı razıdır',
    caption: 'id siyahısında eyni klik 1 key-li instance-ı açır. Hər iki siyahı Ana (open), Ben, Cem çap edir.',
  },
  {
    title: 'Ana-nı data-dan sil',
    caption:
      'shift() birinci adamı silir. Array indi Ben, Cem-dir. Hələ heç nə render olunmayıb: komponent növbəti tick-də yenilənir.',
  },
  {
    title: 'Hər siyahı fərqli sətri silir',
    caption:
      'Index-ə görə 0 və 1 key-ləri hələ var, 2 isə yoxdur, ona görə Vue Cem-i göstərən instance-ı unmount edir. id-yə görə 1 yoxdur, ona görə Ana-nınkını unmount edir. Eyni data, fərqli sətirlər məhv olur.',
  },
  {
    title: 'Index-ə görə state köçdü',
    caption:
      '0 instance-ı Ben-i göstərmək üçün patch olundu, amma onun open-i hələ də true-dur. Ben indi açıq görünür, halbuki ona heç kim klik etməyib. Sətirdəki hər state (toggle, input-un text-i, focus) növbəti adama sürüşür.',
  },
  {
    title: 'id-yə görə hər sətir öz adamını saxladı',
    caption:
      'id siyahısı Ana-nın instance-ını state-i ilə birlikdə məhv etdi, Ben və Cem-inkilərə toxunmadı: Ben, Cem. Sətirləri mövqeyə görə yox, item-ə aid olan bir şeyə görə key-lə.',
  },
]

export const legend = ['indi işləyir', 'sakit duran data və ya sətir', 'öz item-i ilə qaldı', 'səhv item-dəki state', 'silindi, unmount olundu']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Siyahı yenidən render olunanda Vue-nun köhnə və yeni sətir siyahısı olur və hansı köhnə sətrin hansı yeni sətir
          olacağına qərar verməlidir. <Term>Key</Term> onun uyğunlaşdırdığı yeganə şeydir. Eyni key: həmin component
          instance-ını və onun DOM-unu saxla, props-unu patch et. Key yoxdur: unmount. Yeni key: mount. Sətrin props-da
          olmayan hər şeyi (lokal ref-lər, input-un text-i, focus, gedən animasiya) key-i hara gedirsə, ora gedir.
          React-in key-ləri də eyni işləyir; bug hər ikisində eyni görünür.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Key = kimlik">
            key “bu əvvəlki ilə eyni sətirdir” deyir. O item-ə aid olmalıdır: database-dən id, slug, siyahı sort,
            filter və ya splice olunanda onunla qalan hər şey.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Index key-ləri mövqeyi izləyir">
            <Code>:key="i"</Code> ilə birinci item-i silmək Vue-nu 0 və 1-ci sətirləri saxlamağa, props-larını patch
            etməyə və sonuncunu atmağa məcbur edir. State öz mövqeyində qalır və başqa item-ə düşür.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Sabit key-lər sətirləri köçürür">
            <Code>:key="p.id"</Code> ilə Vue dəqiq silinən item-in sətrini unmount edir, qalanlarını isə state-ləri ilə
            birlikdə köçürür və ya saxlayır.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Key təzə instance-a məcbur edə bilər">
            tək komponentin key-ini dəyişmək köhnə instance-ı atır və yenisini mount edir: redaktə etdiyi record dəyişəndə
            formu sıfırlamağın təmiz yolu.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Hər v-for-u item-ə aid olan id ilə key-lə. Sətirlərdə state, input və ya komponent varsa, heç vaxt index ilə.',
            'Index key yalnız heç vaxt yenidən sıralanmayan, filter və ya splice olunmayan və sətirləri heç nə saxlamayan statik siyahı üçün yaxşıdır.',
            'Key-lər qardaşlar arasında unikal olmalıdır. Eyni adlı iki item-ə ad yox, id lazımdır.',
            'Komponentin mövzusu dəyişəndə yenidən başlamasını istəyirsən? Hər field-i əllə sıfırlamaq əvəzinə ona :key="subject.id" ver.',
            'Hələ id-si olmayan item əlavə edəndə render zamanı yox, yaradılma anında müvəqqəti id yarat (counter, crypto.randomUUID()).',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Uncontrolled input-lar">
            <Code>v-model</Code>-siz <Code>{'<input>'}</Code> text-ini data-da yox, DOM elementində saxlayır. Index
            key-lərlə yuxarıya əlavə etmək text-i yeni birinci sətrə köçürür.
          </Trap>
          <Trap title="Kimsə silənə qədər hər şey qaydasında görünür">
            Index key-ləri yalnız sona əlavə edən hər testdən keçir. Bug silmədə, yuxarıya əlavədə, sort və filter-də
            çıxır, bunlar isə istifadəçilərin siyahılarla məhz etdiyi işlərdir.
          </Trap>
          <Trap title="Hər render-də təsadüfi key">
            <Code>:key="Math.random()"</Code> hər render-də hər key-i yeni edir, ona görə hər sətir hər dəfə unmount və
            yenidən mount olunur: state itir, iş boşa gedir.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə Node-da real Vue 3.5 ilə işləyir, DOM-u jsdom verir; <Code>Row.vue</Code> Vue-nun öz SFC compiler-i ilə
            compile olunur. Təkrar key xəbərdarlığı tapdığı key ilə, amma component trace-siz çap olunur. Quiz-lər{' '}
            <Code>import</Code> sətrini buraxır.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bu siyahını approve edərdinmi? Birinci sətrə qeyd yazılır, sonra yuxarıya milk əlavə olunur. Qeyd hansı sətirdədir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. Index key-lərlə yeni milk item-i 0 key-ini alır, ona görə mövcud birinci p və onun input-u milk üçün təkrar işlədilir, bread üçün yazılmış qeyd də milk-in yanında qalır. Hər todo-ya aid olan id ilə key-lə."
          />
          <Quiz
            filename="predict.js"
            question="Profile userId ilə key-lənib. Draft yazılır, sonra userId dəyişir. Nə çap olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Key dəyişdi, ona görə Vue köhnə Profile-ı unmount edib yenisini mount edir: mounted iki dəfə çap olunur və yeni instance-ın draft-ı boş başlayır. Key olmasaydı, eyni instance id 2 alıb köhnə draft-ı saxlayardı."
          />
          <Quiz
            filename="predict.js"
            question="Adlar key kimi işlədilir və yeni siyahıda Ana iki dəfədir. Nə baş verir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Vue development-də təkrar key-lər barədə xəbərdarlıq edir və yenə də üç item render edir, amma iki Ana sətrini bir-birindən ayıra bilmir, ona görə state və DOM səhv olana bağlana bilər. Unikal id işlət."
          />
        </div>
      </Section>
    </Article>
  )
}
