import type { StepCopy } from '../../../components/LessonPlayer'
import {
  Article,
  Code,
  KeyItem,
  KeyList,
  LessonLink,
  Rules,
  Section,
  Term,
  Trap,
  Traps,
} from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "ScrollView vs FlatList". Technical terms (ScrollView, FlatList, VirtualizedList, render,
 * mount, unmount, renderItem, props, state, window, batch, JS thread…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Sayan sətir',
    caption:
      'React Row-u hər çağıranda o, renders-ə bir əlavə edir. Hər render JS thread-də JavaScript işidir, üstəlik yaradılacaq bir native view.',
  },
  {
    title: 'ScrollView hamısını render edir',
    caption:
      'ScrollView children-i olduğu kimi götürür: 300 Row elementi, yəni ilk kadrdan əvvəl 300 render və 300 view. Telefon ekranına onlardan təxminən 16-sı sığır.',
  },
  {
    title: 'FlatList əvvəlcə 10 render edir',
    caption:
      'FlatList element-ləri yox, data-nı alır və renderItem-i yalnız göstərməyə qərar verdiyi sətirlər üçün çağırır. İlk render initialNumToRender-dir: 10 sətir.',
  },
  {
    title: 'Ölçüldü: üç ekran',
    caption:
      'Native siyahının 800 hündürlükdə olduğunu bildirəndə FlatList 5 ekranlıq window-u doldurur: 2 yuxarıda, görünən biri, 2 aşağıda. Yuxarıda heç nə yoxdur, ona görə 3 ekran: 0-47 sətirləri.',
  },
  {
    title: '150-ci sətrə sürüşdü',
    caption:
      'Window hərəkət edir: 117-197 sətirləri render olunur, 10-116 sətirləri unmount olunur. 0-9 sətirləri mount qalır ki, yuxarıya qayıtmaq dərhal olsun. 300-dən 91 sətir mount-dur.',
  },
  {
    title: 'Sonda',
    caption:
      'Aşağıda window yuxarıdakı 2 ekran üstəgəl son ekrandır: 251-299 sətirləri. Aradakı hər şey unmount olundu, ona görə siyahı nə qədər uzun olsa da yaddaş sabit qalır.',
  },
  {
    title: 'onEndReached bir dəfə işləyir',
    caption:
      'Aşağıda FlatList onEndReached-i çağırır, data-nın bu uzunluğu üçün bir dəfə. onEndReachedThreshold olmasa sona 2 px qalana qədər gözləyir; 0.5 növbəti səhifəni yarım ekran əvvəl başladır.',
  },
  {
    title: 'Mübadilə',
    caption:
      'FlatList bütün sürüşmə boyu 186 sətir render etdi, kiçik batch-lərə bölərək; ScrollView ilk kadrdan əvvəl 300 etdi. Unmount olunan sətirlər state-ini itirir, sürətli atışda isə boş sahələr görünə bilər.',
  },
]

export const legend = [
  'indi render olunur',
  'sakit data və ya props',
  'mount qalır / düzəliş',
  'boşuna render olundu',
  'unmount olunub',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          ScrollView sürüşən qutudur: ona verdiyin bütün children ilk kadrdan əvvəl render olunur, yerləşdirilir və native
          view-a çevrilir. FlatList isə element-lər yox, data alır və hansı sətirlərin olacağına özü qərar verir.{' '}
          <Term>O, ekranda görünənin ətrafında ekranlarla ölçülən bir window qədər sətri mount saxlayır, qalanını unmount
          edir</Term>, yerində isə lazımi ölçüdə boş sahə qoyur.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="initialNumToRender">
            heç nə ölçülməmişdən əvvəl render olunan sətirlər: default 10. Bu sətirlər heç vaxt unmount olunmur, ona görə
            yuxarıya qayıtmaq dərhal olur.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="windowSize">
            nə qədərinin mount qaldığı, ekranlarla: default 21 (10 yuxarıda, görünən biri, 10 aşağıda). Nümunə rəqəmlər
            kiçik olsun deyə 5 işlədir. Böyük dəyər daha az boş görüntü və daha çox yaddaş deməkdir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Batch-lər">
            window <Code>maxToRenderPerBatch</Code> (10) sətirlik batch-lərlə dolur, hər{' '}
            <Code>updateCellsBatchingPeriod</Code> (50 ms) bir batch, ona görə arada JS thread toxunuşlar üçün boş qalır.
          </KeyItem>
          <KeyItem swatch="bg-neutral" name="getItemLayout">
            sabit hündürlüklü sətirlərdə FlatList-ə n-ci sətrin harada olduğunu onu render etmədən deyir, ona görə o,
            yoldakı hər sətri ölçmədən birbaşa 150-ci sətrə keçə bilir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'ScrollView-u qısa və məhdud məzmun üçün işlət: form, ayarlar ekranı, bir neçə kart.',
            'Data-dan gələn və böyüyə bilən hər şey üçün FlatList (və ya SectionList) işlət: lentlər, axtarış nəticələri, mesajlar.',
            'Başlıq və sonluğu ListHeaderComponent və ListFooterComponent-ə qoy, heç vaxt şaquli ScrollView içində FlatList qoyma.',
            'Sətrin itirməməli olduğu state-i (işarə, qaralama) sətirdə yox, data-da və ya valideyndə saxla: sətirlər unmount olunur.',
            'onEndReachedThreshold-u açıq təyin et və fetch-i qoru ki, qısa ilk səhifə və ya təkrar çağırış bir neçə yox, bir səhifə yükləsin.',
            'Sətirlərin hündürlüyü sabitdirsə getItemLayout əlavə et.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="ScrollView içində FlatList">
            Xarici ScrollView siyahının məzmunu qədər uzanmasına imkan verir, ona görə bütün siyahı görünən sayılır və hər
            sətir render olunur (quiz 1). Development build-də React Native “VirtualizedLists should never be nested inside
            plain ScrollViews” yazır; ScrollView-un Jest mock-u yazmır, ona görə nümunə sayı göstərir.
          </Trap>
          <Trap title="Sətirlər unudur">
            Window-dan çıxan sətir unmount olunur və onun <Code>useState</Code>-i də onunla gedir. Geri sürüşəndə o, təzədən
            mount olunur (quiz 2).
          </Trap>
          <Trap title="Heç sürüşmədən onEndReached">
            İlk səhifə ekran üstəgəl threshold-dan qısadırsa, siyahı artıq “sondadır” və mount olunan kimi 2-ci səhifəni
            istəyir (quiz 3). <Code>onEndReachedThreshold</Code> ümumiyyətlə olmasa, docs default kimi 2 ekran desə də,
            0.89 yalnız sona 2 px qalanda işləyir.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə React Native 0.89-un real ScrollView, FlatList və VirtualizedList-ini React Native-in test setup-ı ilə
            Jest altında işlədir. Telefon yoxdur: native-in göndərəcəyi layout və scroll event-lərini test göndərir, fake
            timer-lər isə FlatList-in batch-lərini işlədir. Saylar realdır; kadr vaxtları yoxdur. FlatList-in render etdiyi
            sətirləri yenidən render olunmaqdan qorumaq növbəti dərsdir:{' '}
            <LessonLink course="rn" slug="flatlist-tuning">
              FlatList rows that re-render
            </LessonLink>
            .
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.jsx"
            question="Bu pull request-i approve edərdinmi? O, başlıq siyahı ilə birlikdə sürüşsün deyə FlatList-i ScrollView içinə qoyur. 300 sətirdən neçəsi render olunur?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. ScrollView içində siyahı məzmunu qədər uzundur, ona görə window hər sətri əhatə edir və 300-ü də batch-lərlə render olunur, sanki ScrollView-dur. Başlığı ListHeaderComponent kimi ötür, window yenə işləyəcək."
          />
          <Quiz
            filename="predict.jsx"
            question="5-ci sətir işarəni useState-də saxlayır. Ona toxun, xeyli aşağı sürüş, geri qayıt. 5-ci sətir nə göstərir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="İşarə yoxdur. y 4000-də 5-ci sətir window-dan kənardadır, ona görə FlatList onu unmount edir və state-i atılır; yuxarıda o, useState(false) ilə yenidən mount olunur. İşarələnmiş id-ləri valideyndə saxla (və extraData ötür)."
          />
          <Quiz
            filename="predict.jsx"
            question="İlk səhifədə 800 hündürlüklü siyahıda 50-lik 20 sətir var, onEndReachedThreshold={0.5}. İstifadəçi sürüşməmiş o, növbəti səhifəni neçə dəfə istəyir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Bir dəfə. Məzmun 1000, ekran 800 hündürlükdədir, ona görə sona 200 qalıb, threshold-un icazə verdiyi 400-ün içində. Real səhifələr ekrandan çox olmalıdır, handler isə səhifə yüklənərkən gələn çağırışlara məhəl qoymamalıdır."
          />
        </div>
      </Section>
    </Article>
  )
}
