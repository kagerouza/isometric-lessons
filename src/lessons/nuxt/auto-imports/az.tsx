import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Auto-imports". Technical terms (auto-import, composable, util, component, build, setup, ref,
 * template, chunk…) and code stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Nuxt üç qovluğu skan edir',
    caption:
      'Build zamanı Nuxt app/components, app/composables və app/utils-i oxuyur və tapdığı hər export-u və component-i qeydə alır. Səhifə onların heç birini import etmir: build import-ları istifadə olunduqları yerə əlavə edir.',
  },
  {
    title: 'Qovluq adın hissəsinə çevrilir',
    caption:
      'components/base/Button.vue BaseButton kimi qeydə alınır: qovluq yolu prefix-dir. Template-in işlətdiyi ad budur və işləyən yeganə ad da budur.',
  },
  {
    title: 'İki fayl, bir ad',
    caption:
      'composables/useCount.ts və utils/useCount.ts hər ikisi useCount export edir. Auto-import-lar bir düz siyahıdır, ona görə onlar toqquşur. Build davam edir və asanlıqla gözdən qaçan bir xəbərdarlıq çap edir.',
  },
  {
    title: 'Digər fayl qalib gəlir',
    caption:
      'Xəbərdarlıq bunu deyir: composable nəzərə alınmayıb, utils-dəki işlədilir. Tətbiqdəki hər useCount() indi müəllifin nəzərdə tutduğu paylaşılan useState ref-ini yox, 1 rəqəmini qaytarır.',
  },
  {
    title: 'Setup server-də işləyir',
    caption:
      'Server səhifəni render edir: setup useCount()-u çağırır və 1 alır, ona görə isRef(n) false-dur. Hələ heç nə sınmır, düymə sadəcə 1 göstərir.',
  },
  {
    title: 'Və yenidən brauzerdə',
    caption:
      'Səhifəni açmaq onu hydrate edir, ona görə setup brauzerdə eyni səhv funksiya ilə yenidən işləyir. Hər iki tərəf razılaşır, buna görə heç nə şikayət etmir.',
  },
  {
    title: 'utils/ funksiyaları template-lərdə işləyir',
    caption:
      'utils/money.ts-dəki money() da auto-import olunur, script-lərdə də, template-lərdə də: paraqraf 4.50 € göstərir. utils/-dəki hər faylın hər export-u siyahıdadır.',
  },
  {
    title: 'Klik sınır',
    caption:
      'Template-dəki n++ ref gözləyir və n.value-ya yazır, amma n 1 rəqəmidir. Klik brauzerdə throw edir. Bug səhifənin heç vaxt adını çəkmədiyi fayldan gəldi.',
  },
  {
    title: 'Lazy component-i göstəriləndə yükləyir',
    caption:
      'Chart əvəzinə LazyChart yazmaq component-i ayrıca chunk-a qoyur, v-if ilk dəfə true olanda yüklənir. more-a klik onu yükləyir, setup-ı da onda işləyir.',
  },
  {
    title: 'Rahatdır, amma bir düz siyahıdır',
    caption:
      'Chart render olunur. Auto-import-lar hər import sətrinə qənaət edir, amma bütün tətbiq bir ad siyahısını paylaşır. Build xəbərdarlıqlarını oxu, adın toqquşa biləcəyi yerdə açıq import et.',
  },
]

export const legend = ['indi işdədir', 'skan olunub, qeydə alınıb', 'nəzərdə tutulduğu kimi tapıldı', 'səhv fayl qalib gəldi, error', 'hələ yüklənməyib']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Nuxt tətbiqində <Code>import</Code>-u nadir hallarda yazırsan. Build zamanı Nuxt <Code>app/components</Code>,{' '}
          <Code>app/composables</Code> və <Code>app/utils</Code>-i, üstəlik öz helper-lərini (<Code>ref</Code>,{' '}
          <Code>useFetch</Code>, <Code>useState</Code>…) skan edir və adların bir <Term>düz siyahısını</Term> saxlayır.
          Compiler script-də və ya template-də bu siyahıdan bir ad görəndə import-u sənin yerinə əlavə edir. Runtime-da heç
          nə global deyil: istifadə olunmayan adlar hər istifadə olunmayan import kimi bundle-dan çıxarılır.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Yola görə component-lər">
            <Code>components/base/Button.vue</Code> <Code>{'<BaseButton>'}</Code>-dur; təkrarlanan seqment atılır, ona görə{' '}
            <Code>base/BaseButton.vue</Code> də <Code>{'<BaseButton>'}</Code>-dur.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Yuxarı səviyyə export-lar">
            birbaşa <Code>composables/</Code> və ya <Code>utils/</Code>-dəki faylın hər export-u siyahıdadır; onların alt
            qovluqlarındakı fayllar isə yox.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Bir siyahı, toqquşmalar">
            eyni adı export edən iki fayl toqquşur. Build xəbərdarlıq edir və birini seçir, Nuxt-un built-in-lərini isə
            ümumiyyətlə əvəz etmək olmur.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Lazy prefix">
            <Code>{'<LazyChart>'}</Code> component-i ayrıca chunk-a bölür, ilk dəfə render olunanda yüklənir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Build xəbərdarlıqlarına error kimi bax: Duplicated imports və Two component files resolving to the same name real bug-lardır.',
            'Composable və util-lərə nə olduqlarını deyən adlar ver (useCartCount, formatMoney) və adı qovluqlar arasında təkrar işlətmə.',
            'Öz funksiyanı heç vaxt Nuxt built-in-inin adı ilə adlandırma (useFetch, useState, navigateTo): onu yeni ad altında bük.',
            'Adın qeyri-müəyyən ola biləcəyi yerdə #imports-dan və ya fayldan açıq import et; açıq import həmişə qalib gəlir.',
            'Yalnız bir hərəkətdən sonra görünən ağır component-lər üçün Lazy prefix-ini işlət.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Xəbərdarlıq sürüşüb keçir">
            Toqquşma build-i dayandırmır. Bu nümunədə composable <Code>utils/</Code>-dəki fayla uduzdu və klik sınmazdan
            əvvəl yeganə əlamət bir build sətri idi.
          </Trap>
          <Trap title="composables/-in alt qovluqları skan olunmur">
            <Code>composables/auth/useUser.ts</Code> auto-import olunmur: <Code>useUser()</Code>-u çağırmaq request zamanı{' '}
            <Code>useUser is not defined</Code> ilə sınır. Onu yuxarı səviyyəli fayldan yenidən export et və ya qovluğu{' '}
            <Code>imports.dirs</Code>-ə əlavə et.
          </Trap>
          <Trap title="Global kimi görünür, amma deyil">
            Nuxt build-indən kənardakı test-lər və adi TypeScript faylları import-ları almır. Onları işlədən kodu Nuxt-un
            test util-ləri ilə işlət və ya açıq import et.{' '}
            <LessonLink course="vue" slug="composables">
              Vue composable-lar dərsi
            </LessonLink>{' '}
            composable-ın nəyi paylaşdığını göstərir.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə real Nuxt 4.7 ilə build olunur (production build) və headless Edge-də açılır. Build xəbərdarlıqları{' '}
            <Code>build · </Code> kimi, yolları tətbiqə nisbətən çap olunur; <Code>server · </Code> və{' '}
            <Code>browser · </Code> sətrin harada işlədiyini göstərir. Qalanını düyməyə və linkə klikləyən driver,{' '}
            <Code>run.js</Code> çap edir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bu useFetch wrapper-ini approve edərdinmi? Səhifə nə göstərir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. useFetch Nuxt built-in-idir, ona görə build xəbərdarlıq edir və özününkünü saxlayır: səhifə Nuxt-un useFetch-ini çağırır, header heç vaxt göndərilmir, API isə no header cavabı verir. Wrapper-i useApi adlandır (və ya $fetch.create işlət)."
          />
          <Quiz
            filename="predict.js"
            question="form/Input.vue və FormInput.vue hər ikisi var. <FormInput /> hansını render edir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Hər iki fayl FormInput adına çevrilir. Build xəbərdarlıq edir və biri qalib gəlir, burada FormInput.vue. Onlardan birinin adını dəyiş; hansı faylın qalib gələcəyinə güvənmək olmaz."
          />
          <Quiz
            filename="predict.js"
            question="Fayl components/base/BaseButton.vue-dur. İki tag-dan hansı düyməni render edir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Nuxt təkrarlanan base seqmentini atır, ona görə component BaseButton-dur. BaseBaseButton heç nəyə uyğun gəlmir və production-da error olmadan boş comment render edir."
          />
        </div>
      </Section>
    </Article>
  )
}
