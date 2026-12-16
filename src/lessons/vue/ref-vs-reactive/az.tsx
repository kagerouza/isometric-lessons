import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "ref vs reactive". Technical terms (ref, reactive, proxy, effect, template, composable, toRefs…)
 * and code stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Ref bir qutudur',
    caption:
      'ref(0) rəqəmi value property-si olan kiçik object-ə bükür. count.value-nu oxumaq izlənir, ona görə onu oxuyan effect count.value++ zamanı yenidən işləyir.',
  },
  {
    title: 'Reactive daxilində unwrap olunur',
    caption:
      'Ref-i reactive object-ə qoy, state.count-u oxuyanda qutunu yox, rəqəmi alırsan: 1. Array-lər unwrap etmir, ona görə state.tags[0] hələ də ref object-dir.',
  },
  {
    title: 'Yazmalar ref-ə gedir',
    caption:
      'state.count = 5 kopyaya yox, həmin ref-ə yazır. count.value-nu oxuyan effect yenidən işləyir, count.value da 5 olur: state və count bir qutunu bölüşür.',
  },
  {
    title: 'Reactive object üzərində effect',
    caption:
      'user proxy-dir; effect user.name-i oxuyur və hi Ana çap edir. İndi o həmin proxy-nin name key-indən asılıdır: user adlı dəyişəndən yox, məhz o object-dən.',
  },
  {
    title: 'Dəyişənə yenidən mənimsətmək',
    caption:
      'user = reactive({...}) dəyişəni tamamilə yeni proxy-yə yönəldir. Effect hələ də proxy 1-i saxlayır. Vue dəyişənin dəyişməsini görə bilmir: yalnız proxy və ya ref üzərindən yazmaları.',
  },
  {
    title: 'Yeni object-ə heç kim baxmır',
    caption:
      'user.name = Cem heç bir effect-in oxumadığı proxy 2-ni dəyişir. user.name Cem olsa da, heç nə çap olunmur. Komponentdə bu, yenilənməyi dayandıran template-dir.',
  },
  {
    title: 'Ref-i əvəz etmək olar',
    caption:
      'Ref ilə bütün object-i əvəz etmək box.value-ya yazmadır və izlənir. Effect Ben ilə yenidən işləyir. ref-ə müraciət etməyin əsas səbəbi budur.',
  },
  {
    title: 'Və dərin qalır',
    caption:
      'Ref-ə qoyulan object də reactive olur, ona görə box.value.name = Cem effect-i yenə işlədir. Yalnız .value-nun özünün izlənməsini istəyirsənsə, shallowRef işlət.',
  },
  {
    title: 'toRefs əlaqəni saxlayır',
    caption:
      'toRefs(form) hər key-i form.email-i oxuyan və yazan ref-ə çevirir. Bu ref-ləri destructure etmək təhlükəsizdir: email və form.email hər iki istiqamətdə eyni qalır.',
  },
]

export const legend = [
  'indi işləyir',
  'sakit duran ref, proxy və ya dəyişən',
  'lazım olduğu üçün yenidən işlədi',
  'əlaqəsi qopub, heç kimin görmədiyi dəyişiklik',
  'unwrap olunmur, izlənmir',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Vue oxuma və yazmaları dəyişən üzərindən yox, proxy və ya <Term>ref</Term> üzərindən izləyir.{' '}
          <Code>ref()</Code> bir izlənən property-si olan kiçik object-dir, <Code>.value</Code>, ona görə istənilən şeyi,
          hətta rəqəmi saxlaya bilir. <Code>reactive()</Code> isə proxy arxasındakı object-in özüdür: <Code>.value</Code>{' '}
          yoxdur, amma onu dəyişdirmək yolu da yoxdur, çünki onu oxuyan hər kəs məhz o proxy-ni saxlayır.
        </p>
        <KeyList>
          <KeyItem swatch="bg-micro" name="Ref-i əvəz etmək olar">
            <Code>box.value = newObject</Code> izlənən yazmadır; <Code>box.value</Code>-nu oxuyan hər kəs yenidən işləyir.
            Ref-ə qoyduğun object-lər də dərin reactive olur.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Reactive dəyişəni yox">
            <Code>user = reactive(…)</Code> lokal dəyişəni dəyişir. Effect-lər və template-lər köhnə proxy-ni saxlayır və
            yenisindən xəbər tutmur.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Unwrap">
            reactive object-in property-si kimi oxunan ref dəyəri kimi çıxır, yazmalar da ref-ə gedir. Template-də
            top-level ref-lər də unwrap olunur. Array elementləri və Map dəyərləri olunmur.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="toRefs və toRef">
            reactive object-in key-lərini həmin key-i oxuyan və yazan ref-lərə çevirir, ona görə onları destructure edə və
            ya qaytara bilərsən və bağlı qalırsan.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Əvəz edə biləcəyin state üçün default olaraq ref() seç: API-dən gələn list-lər, seçilmiş element, reset etdiyin hər şey.',
            'reactive()-i yalnız mutate etdiyin object üçün işlət və onu saxlayan dəyişənə heç vaxt yenidən mənimsətmə.',
            'Reactive object-i reset etmək üçün onu mutate et: Object.assign(state, initial()), və ya onu ref-də saxla və .value-nu əvəz et.',
            'Composable-dan ref-lər (və ya toRefs(state)) qaytar ki, çağıran reactivity-ni itirmədən destructure edə bilsin.',
            'Script kodunda .value yaz; template top-level ref-ləri özü unwrap edir, amma array və Map-lər yox.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Array və Map-lərdə ref-lər">
            <Code>reactive({'{ n }'})</Code> <Code>n</Code>-i unwrap edir, amma <Code>reactive([n])</Code> və Map ref
            object-i saxlayır. <Code>list[0] + 1</Code> <Code>[object Object]1</Code> verir; yenə <Code>.value</Code>{' '}
            lazımdır.
          </Trap>
          <Trap title="Composable daxilində yenidən mənimsətmək">
            Fetch-dən sonra <Code>state = reactive(fresh)</Code> edən composable komponenti heç bir xəbərdarlıq olmadan
            həmişəlik köhnə object-i göstərməyə məcbur edir. Data-nı ref-də saxla və <Code>.value</Code>-nu dəyiş.
          </Trap>
          <Trap title="Ref-in dəyərini destructure etmək">
            <Code>{'const { name } = box.value'}</Code> string-i bir dəfə kopyalayır, reactive object-i destructure etmək
            kimi. Canlı qalmalı olan yerdə <Code>box.value.name</Code> oxu.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə Node-da real Vue 3.5 ilə işləyir. <Code>log</Code> <Code>flush: 'sync'</Code> ilə{' '}
            <Code>watchEffect</Code>-dir, ona görə hər effect data-sı dəyişən an yenidən işləyir və hər trigger
            ardıcıllıqla görünür; komponentin render-i isə toplanır. Quiz-lər <Code>import</Code> sətrini buraxır.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bu reset()-i approve edərdinmi? Ekrandakı list effect-dir. eggs əlavə olunandan sonra nə göstərir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. reset() dəyişəni yeni proxy-yə yönəldir, amma effect hələ də içində milk olan köhnəsini saxlayır, ona görə heç vaxt yenidən işləmir: 1 göstərir, yeni object-də də 1 element var, eggs. Ref işlət və todos.value-nu dəyiş, və ya mutate et: todos.items.length = 0."
          />
          <Quiz
            filename="predict.js"
            question="Eyni ref property-də, array-də və Map-də durur. Nə çap olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Yalnız adi property unwrap olunur, ona görə state.n 1-dir və cəm 2-dir. Array elementi və Map dəyəri ref object-in özüdür; 1 əlavə etmək onu string-ə çevirir."
          />
          <Quiz
            filename="predict.js"
            question="a destructure olunub, b toRef-dir. Nə çap olunur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="a bir dəfə, 1 kimi kopyalandı, ona görə state.a = 2 ona çatmır. b state.b-ni oxuyur və yazır: state.b = 2-dən sonra 2 göstərir, b.value = 3 isə state.b-yə 3 yazır."
          />
        </div>
      </Section>
    </Article>
  )
}
