import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Props, emits and v-model". Technical terms (props, emit, event, v-model, defineModel, ref,
 * render, setup, listener, computed…) and code stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Props yalnız oxumaq üçün gəlir',
    caption:
      'defineProps parent-in nə ötürə biləcəyini elan edir. props child-ın oxuya bildiyi, amma yaza bilmədiyi reactive object-dir: bu dəyərlər parent-indir, o hər render-də yenilərini aşağı ötürür.',
  },
  {
    title: 'defineModel bir prop və bir event-dir',
    caption:
      'defineModel() modelValue prop-u və update:modelValue event-i elan edib ref qaytarır. Onu oxumaq prop-u oxuyur; ona yazmaq event emit edir və qərarı parent-ə buraxır.',
  },
  {
    title: 'Prop-dan düzəldilən ref kopyadır',
    caption:
      'ref(props.start) setup işləyəndə start-ı bir dəfə oxuyur və 1-i yeni ref-də saxlayır. Bundan sonra copy child-ın öz state-idir. Onu prop-a heç nə bağlamır.',
  },
  {
    title: 'v-model iki binding-dir',
    caption:
      'Parent-də v-model="count" :modelValue="count" və count-u təyin edən @update:modelValue-ya compile olunur. start adi prop kimi ötürülür. Mount Stepper-in setup-ını işlədir.',
  },
  {
    title: 'İlk render',
    caption: 'Child start-ı, onun kopyasını və model-i göstərir: 1 1 0. Hələlik üçü də razılaşır.',
  },
  {
    title: 'Prop-a yazmaq rədd olunur',
    caption:
      'bad() props.start++ işlədir. props object-i child üçün readonly-dir, ona görə yazma alınmır və development build xəbərdarlıq edir. Production-da səssiz alınmır. Heç nə yenidən render olunmur.',
  },
  {
    title: 'Parent prop-u dəyişir',
    caption:
      'Parent-də start.value = 5 onun render-ini yenidən işlədir və o aşağı start: 5 ötürür. Child-ın props-u yenilənir və render-i yenidən işləyir. Prop yalnız belə dəyişir.',
  },
  {
    title: 'Kopya köhnəldi',
    caption:
      'Child indi 5 1 0 göstərir. props.start 5-dir, amma copy hələ də setup-da oxuduğu 1-i saxlayır. Prop-un lokal kopyası onu izləmir; lazımdırsa computed işlət və ya prop-u watch et.',
  },
  {
    title: 'Child event ilə xahiş edir',
    caption:
      'inc() model.value++ işlədir. Child özü heç nəyi dəyişmir: defineModel 1 ilə update:modelValue emit edir və parent-in listener-i (v-model-in ikinci yarısı) işləyir.',
  },
  {
    title: 'Parent yazır, prop geri qayıdır',
    caption:
      'Listener count-u 1 edir, parent yenidən render olunub aşağı modelValue: 1 ötürür, model 1 oxuyur. Data hələ də bir istiqamətdə axır: aşağı props kimi, yuxarı event kimi.',
  },
]

export const legend = ['indi işləyir', 'sakit duran state və ya prop', 'lazım olduğu kimi yeniləndi', 'köhnəlmiş, rədd olunmuş, xəbərdarlıq', 'iştirak etmir']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Data bir istiqamətdə axır. Parent hər render-də <Term>props</Term>-u aşağı ötürür; child onları oxuyur və heç
          vaxt yazmır. Child dəyərin dəyişməsini istəyəndə <Term>emit</Term> ilə event göndərir, dəyərin sahibi olan
          parent isə qərar verir. <Code>v-model</Code> sadəcə razılaşdırılmış adları olan bu cütdür: aşağı{' '}
          <Code>modelValue</Code> prop-u, yuxarı <Code>update:modelValue</Code> event-i. React-də də eyni qayda var (props
          və callback); Vue ona ad verir və hər iki yarını birdən yazmaq üçün <Code>defineModel()</Code> verir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Props readonly-dir, səthi">
            child-ın <Code>props</Code> object-i yazmaları rədd edir və development-də xəbərdarlıq edir. Onun içindəki
            object-lər parent-in öz reactive object-ləridir və onlara yazmaq rədd olunmur.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Event-lər yuxarı gedir">
            <Code>emit('update:modelValue', v)</Code> parent-in listener-ini çağırır. Yeni dəyər növbəti render-də prop
            kimi geri gəlir.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="defineModel">
            prop-u və event-i elan edib ref qaytarır: onu oxumaq prop-u oxuyur, ona yazmaq emit edir.{' '}
            <Code>v-model:title</Code> ilə adlar <Code>title</Code> və <Code>update:title</Code> olur.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Kopyalar izləmir">
            <Code>ref(props.x)</Code> və ya <Code>const {'{ x }'} = props</Code> prop-u bir dəfə oxuyur. Parent-dən
            gələn sonrakı dəyərlər kopyaya heç vaxt çatmır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Prop-a heç vaxt yazma, onun saxladığı object-in içinə də. Event emit et və sahibi dəyişsin.',
            'İkitərəfli binding üçün defineModel işlət; prop və event adlarını sənin əvəzinə uyğun saxlayır.',
            'Prop-dan törənən dəyər lazımdır? Prop-u izləsin deyə computed(() => props.x * 2) işlət.',
            'Prop-dan başlayan redaktə oluna bilən draft lazımdır? Onu bilərəkdən kopyala və prop dəyişəndə draft-ı sıfırlamaq üçün prop-u watch et.',
            'Hər event-i defineEmits ilə elan et. Elan olunmamış adlar attribute sayılır və root elementə ötürülür.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Dərin yazmalar qoruyucudan keçir">
            <Code>props.start = 2</Code> xəbərdarlıq edir, amma <Code>props.item.qty++</Code> etmir: readonly wrapper
            səthidir, item isə parent-in reactive object-idir. İşləyir, buna görə merge olunur, sonra isə cart-ı hansı
            komponentin dəyişdiyini heç kim bilmir.
          </Trap>
          <Trap title="Listener-siz prop">
            <Code>:model-value</Code>-nu <Code>@update:model-value</Code> olmadan ötürmək defineModel-ə xəbər veriləcək
            kimsə qoymur. Vue onda dəyəri child-da lokal saxlayır və child ilə parent səssizcə fərqli şey düşünür.
          </Trap>
          <Trap title="Props-u destructure etmək">
            Vue 3.5-də <Code>{'<script setup>'}</Code>-da <Code>const {'{ start }'} = defineProps(…)</Code> reactive
            qalır, çünki compiler onu <Code>props.start</Code>-a çevirir. Başqa yerdə destructure etmək və ya{' '}
            <Code>start</Code>-ı funksiyaya ötürmək yenə də dəyəri kopyalayır.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə Node-da real Vue 3.5 ilə işləyir; <Code>Stepper.vue</Code> Vite plugin-i kimi Vue-nun öz SFC compiler-i
            ilə compile olunur. Xəbərdarlıq development build-indəndir (production səssiz rədd edir) və dəyişməkdən imtina etdiyi props object-i ilə, component trace-siz
            çap olunur. Quiz-lər <Code>import</Code> sətrini buraxır.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bu Row komponentini approve edərdinmi? Düyməyə bir dəfə klik olunur. Nə çap olunur?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="İşləyir, problem də budur: xəbərdarlıq yoxdur, çünki props yalnız səthi readonly-dir və item parent-in reactive object-idir. Child indi parent-in cart-ını birbaşa dəyişir. Event emit et (və ya defineModel işlət), qty-ni sahibi yeniləsin."
          />
          <Quiz
            filename="predict.js"
            question="Parent model dəyərini ötürür, amma listener yoxdur. Klikdən sonra düymə və parent nə göstərir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="defineModel update:modelValue emit edir, amma heç kim dinləmir, ona görə open false qalır. Parent listener ötürmədiyi üçün Vue yeni dəyəri lokal saxlayır və düymə true göstərir. Hər iki yarı bağlansın deyə v-model işlət."
          />
          <Quiz
            filename="predict.js"
            question="Parent v-model:title işlədir. Child update:modelValue emit edir. title nədir və DOM-da nə var?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="v-model:title title prop-u ötürür və update:title-ı dinləyir. Child heç birini elan etməyib, ona görə title A qalır, elan olunmamış title prop-u isə düymədə HTML attribute kimi düşür. Child-da defineModel('title') işlət."
          />
        </div>
      </Section>
    </Article>
  )
}
