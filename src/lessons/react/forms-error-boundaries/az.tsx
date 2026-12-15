import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Forms and error boundaries". Technical terms (controlled, uncontrolled, error boundary,
 * fallback, ref, render, state, event handler, effect, promise…) stay in English, as do code and scene labels.
 */

export const steps: StepCopy = [
  {
    title: 'Mount: Form Boundary-nin içində render olur',
    caption:
      'Boundary-də xəta yoxdur, ona görə sadəcə child-larını render edir. Form state-dən name = "Ada" ilə render olur. note sahəsi defaultValue ilə başlayır və React ona bir daha toxunmur.',
  },
  {
    title: 'onChange-siz value: xəbərdarlıq',
    caption:
      'tag input-unda value="js" var, onChange yoxdur. React xəbərdarlıq edir: istifadəçi yaza bilər, amma React hər düymədən sonra "js"-i geri qaytarır. onChange əlavə et, defaultValue işlət və ya readOnly yaz.',
  },
  {
    title: 'Controlled sahəyə yazmaq',
    caption:
      '"Adam" yazmaq onChange-i, o da setName-i çağırır. Form yenidən render olur və React "Adam"-ı input-a geri yazır. Həqiqət mənbəyi state-dir: hər düyməyə bir render.',
  },
  {
    title: 'Uncontrolled sahəyə yazmaq',
    caption:
      'note-a "buy milk" yazmaq yalnız DOM node-unu dəyişir. State dəyişmir, ona görə heç nə render olmur və heç nə log olunmur. React dəyəri hələ bilmir.',
  },
  {
    title: 'Save: state-i və DOM-u oxu',
    caption:
      'Handler name-i bu render-in state-indən, note-u isə ref vasitəsilə birbaşa DOM-dan oxuyur. Form submit-də bunun əvəzinə new FormData(form) ilə oxumaq olardı.',
  },
  {
    title: 'Timer xəta atır: Boundary bunu görmür',
    caption:
      'Timer callback-i sonra, heç bir render-dən kənarda işləyir. React stack-də yoxdur, ona görə xəta birbaşa window-un error listener-inə gedir. Form ekranda heç nə olmamış kimi qalır.',
  },
  {
    title: 'Event handler xəta atır: eyni hekayə',
    caption:
      'x-ə klik onClick-in içində xəta atır. Event handler-lər render bitəndən sonra işləyir, ona görə Boundary iştirak etmir: xətanı window alır və UI dəyişmir.',
  },
  {
    title: 'Adı sil: render xəta atır',
    caption:
      'name-i "" etmək Form-u render edir, name[0] undefined olur və .toUpperCase() render zamanı xəta atır. Bunu React tutur: Form-dan yuxarıdakı ən yaxın boundary-ni tapır.',
  },
  {
    title: 'Boundary tutur və fallback-ı render edir',
    caption:
      'getDerivedStateFromError xətanı saxlayır və Boundary bu dəfə fallback ilə yenidən render olur. Sonra React bütün render-i bir dəfə sıfırdan təkrarlayır, eyni cür uğursuz olur və yenə tutur.',
  },
  {
    title: 'Commit: Form yox olur, fallback qalır',
    caption:
      'React fallback-ı commit edir və Form-u bütün state-i və DOM-u ilə silir: yazılmış note itir. Tutulmuş xətanı log edir. Handler və timer-lərdəki xətaları isə yenə sən tutmalısan.',
  },
]

export const legend = [
  'işləyir / yazılır',
  'dəyər React state-indədir',
  'dəyər DOM-dadır',
  'xəbərdarlıq və ya tutulmamış xəta',
  'boundary tutub',
  'xəta atan render',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Formun və onun xətalarının davranışını iki sual həll edir: <em>dəyər harada yaşayır</em> və{' '}
          <em>xəta atılanda React stack-dədirmi</em>.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Controlled input">
            <Code>value</Code> + <Code>onChange</Code>. Dəyər state-də yaşayır; hər düymə bir render-dir və React state-i
            input-a geri yazır. Onu istənilən vaxt yoxlaya, formatlaya və ya sıfırlaya bilərsən.
          </KeyItem>
          <KeyItem swatch="bg-neutral" name="Uncontrolled input">
            <Code>defaultValue</Code> başlanğıc mətni qoyur və React əlini çəkir. Dəyər DOM-da yaşayır; lazım olanda onu{' '}
            <Term>ref</Term> ilə və ya submit zamanı <Code>new FormData(form)</Code> ilə oxu. Hər düyməyə render yoxdur.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="onChange-siz value">
            Dəyər React-indir, amma onu heç nə dəyişə bilmir, ona görə sahə faktiki olaraq read-only olur və React
            xəbərdarlıq edir. <Code>onChange</Code> əlavə et, <Code>defaultValue</Code>-ya keç və ya <Code>readOnly</Code>{' '}
            yaz.
          </KeyItem>
        </KeyList>
        <p>
          <Term>Error boundary</Term> <Code>static getDerivedStateFromError</Code> olan (log üçün istəyə görə{' '}
          <Code>componentDidCatch</Code> da) class component-dir. React child-ları render edərkən, onların lifecycle
          metodlarında və ya effect-lərində atılan xətanı tutur və yuxarıdakı ən yaxın boundary-yə verir, o da onların
          yerində fallback render edir. Bunun üçün hələ hook yoxdur; <Code>react-error-boundary</Code> kimi kitabxanalar
          class-ı sənin üçün bükür.
        </p>
      </Section>

      <Section title="Boundary nəyi tutmur">
        <p>
          Event handler-lər, timer-lər, promise callback-ləri və React render-i bitirəndən sonra işləyən hər şey. Onlar xəta
          atanda React stack-də olmur, ona görə xəta hər JavaScript xətasının getdiyi yerə gedir: brauzerin{' '}
          <Code>window</Code> <Code>error</Code> event-inə (promise-lər üçün <Code>unhandledrejection</Code>) və console-a.
          UI dəyişmir və bu çox vaxt "düymə heç nə etmir" kimi görünür.
        </p>
        <p>
          Nümunədə jsdom klik xətasını brauzer kimi <Code>window</Code>-a bildirir. Timer isə Node-da işləyir, ona görə
          gizli driver onun tutulmamış exception-ını <Code>ErrorEvent</Code> kimi <Code>window</Code>-a ötürür, brauzer də
          bunu belə edərdi; üçüncü quiz tutulmamış promise reject-ini eyni yolla ötürür. Belə xəta üçün fallback göstərmək
          istəyirsənsə, onu tut və state-ə yaz (<Code>setError(e)</Code>, sonra ona görə render et və ya xəta at).
        </p>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Hər sahəyə bir sahib seç: state (value + onChange) və ya DOM (defaultValue + ref və ya FormData). Sahəni ikisi arasında dəyişmə.',
            'onChange-siz value prop-u read-only sahədir. React mount zamanı xəbərdarlıq edir.',
            'Error boundary-lər altındakı component-lərin render-ində, lifecycle metodlarında və effect-lərində atılan xətaları tutur.',
            'Event handler-lərdə, timer-lərdə, async kodda və boundary-nin özündə atılan xətaları tutmur.',
            'Boundary xətanı tutanda React onun altındakı hər şeyi unmount edir. O alt ağacdakı state və yazılmış mətn itir.',
            'Boundary-ləri səhifənin müstəqil hissələrinin ətrafına qoy ki, bir sınıq widget qalanını ağartmasın.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="React uğursuz render-i bir dəfə təkrarlayır">
            Log-da render '' və fallback iki dəfə görünür. Render xətasından sonra React həmin cəhdi atır və təslim olmazdan
            əvvəl sıfırdan bir dəfə də render edir; side effect-li render onları iki dəfə işlədərdi.
          </Trap>
          <Trap title="value-ya undefined sahəni uncontrolled edir">
            <Code>user.name</Code> hələ undefined ikən <Code>value={'{user.name}'}</Code> uncontrolled input yaradır; ad
            gələndə React sahənin rejim dəyişdiyini deyib xəbərdarlıq edir. <Code>''</Code>-dən başla.
          </Trap>
          <Trap title="Async handler səssizcə uğursuz olur">
            <Code>onClick</Code>-in içində reject olan <Code>await</Code> tutulmamış reject-ə çevrilir. Yuxarıdakı boundary
            bundan xəbər tutmur. await-i try/catch-ə al və xətanı state-dən render et.
          </Trap>
          <Trap title="Development production-dan çox göstərir">
            Xəbərdarlıq və React-in "The above error occurred…" log-u development build-dəndir. Production da xətanı tutur
            və fallback-ı render edir, amma daha az log yazır: xətaları <Code>componentDidCatch</Code>-dən və ya root-un{' '}
            <Code>onCaughtError</Code>-undan özün bildir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="State yazmayan onChange: nə log olunur?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Yazmaq istifadəçinin yazdığı mətnlə onChange-i çağırır, ona görə 'change Adam' log olunur. Amma value='Ada' heç dəyişmir, ona görə React event-dən sonra input-a yenidən 'Ada' yazır. Sonra DOM-u oxumaq 'Ada' verir. onChange olduğu üçün React xəbərdarlıq etmir."
          />
          <Quiz
            question="Boundary altında effect xəta atır: nə log olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Effect-lər React-in ağac üzərindəki işinin bir hissəsidir, ona görə oradakı xəta render xətası kimi tutulur. Chart render və commit olur, effect-i xəta atır və ən yaxın boundary Chart-ı unmount edib fallback-a keçir."
          />
          <Quiz
            question="Pull request Profile-ı 'uğursuz save-ləri idarə etmək' üçün boundary-yə bükür. Bunu təsdiqləyərdinmi?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Yox. Reject async event handler-də, render-dən çox sonra baş verir. React stack-də deyil, ona görə boundary onu heç görmür: fallback yoxdur, msg dəyişmir və xəta tutulmamış reject kimi qalır. Onu save-in içində tut və state-də saxla, sonra göstər və ya render zamanı xəta at."
          />
        </div>
      </Section>
    </Article>
  )
}
