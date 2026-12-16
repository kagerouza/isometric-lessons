import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Pinia stores". Technical terms (store, state, getter, action, pinia, reactive, ref, patch,
 * subscribe, setup…) and code stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'defineStore onu yalnız təsvir edir',
    caption:
      'defineStore funksiya qaytarır, useCart. Hələ heç nə yaradılmayıb: nə state, nə proxy. cart id-si Pinia-nın store-u saxlayacağı key-dir.',
  },
  {
    title: 'app.use(pinia) onu aktiv edir',
    caption:
      'createPinia() bu app-ın bütün store-larını saxlayacaq konteyneri yaradır. app.use(pinia) onu quraşdırır və aktiv edir ki, useCart() hara baxacağını bilsin.',
  },
  {
    title: 'Hər pinia-ya bir store',
    caption:
      'İlk useCart() state()-i işlədir və nəticəni reactive()-ə bükür. Sonrakı hər çağırış eyni store-u qaytarır, ona görə cart === useCart() true-dur. Hər app-ın (və ya hər server request-inin) öz pinia-sı, deməli öz cart-ı var.',
  },
  {
    title: 'Destructuring dəyəri kopyalayır',
    caption: 'Store reactive object-dir. { count } = cart getter-i bir dəfə oxuyur və 0 rəqəmini saxlayır, istənilən reactive object-dəki eyni tələ.',
  },
  {
    title: 'storeToRefs əlaqəni saxlayır',
    caption:
      'storeToRefs(cart) action-ları buraxaraq hər state key-i və getter üçün ref qaytarır. live.value store üzərindən oxuyur, ona görə badge effect-i count-u izləyir.',
  },
  {
    title: 'Action state-i dəyişir',
    caption: 'add action-dur: this-i store olan metod. O items-ə push edir, count getter-i yenidən hesablanır və badge 1 ilə yenidən işləyir.',
  },
  {
    title: 'Kopya yerindən tərpənmədi',
    caption: 'count hələ də 0-dır, live isə 1. Destructure olunmuş count-u işlədən template həmişəlik 0 göstərərdi. storeToRefs ilə destructure et və ya cart.count oxu.',
  },
  {
    title: '$patch dəyişiklikləri qruplaşdırır',
    caption:
      'Funksiya ilə $patch bir neçə dəyişikliyi bir kimi edir: $subscribe iki yazma yox, bir patch function eşidir. Badge push üçün bir dəfə yenidən işlədi; oxuduğu heç nə coupon-a toxunmadı.',
  },
  {
    title: '$reset state()-i yenidən işlədir',
    caption:
      '$reset təzə object üçün state()-i çağırır və onu patch edir, ona görə subscription daha bir patch function eşidir. $reset yalnız option store-larda var; setup store-un çağırmağa state()-i yoxdur.',
  },
  {
    title: 'Başlanğıca qayıt',
    caption: 'count 0-dır, coupon yenə boşdur: eyni store object-i, içində yeni state. cart-ı oxuyan hər komponent onunla birlikdə yeniləndi.',
  },
]

export const legend = ['indi işləyir', 'sakit duran store state-i', 'lazım olduğu kimi yeniləndi', 'köhnəlmiş kopya', 'hələ yaradılmayıb']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>Pinia</Term> store-u hər <Term>pinia</Term> instance-ı üçün bir dəfə yaradılan və{' '}
          <Code>useCart()</Code> çağıran hər kəsə verilən <Code>reactive()</Code> object-dir. <Code>defineStore</Code>{' '}
          onu yalnız təsvir edir; <Code>app.use(pinia)</Code>-dan sonrakı ilk <Code>useCart()</Code> onu qurur. Hər app öz
          pinia-sını aldığı üçün ortaq state module-da yox, app-da yaşayır: composables dərsindəki module səviyyəli ref-dən
          fərq budur və store-ların server-də təhlükəsiz olmasının səbəbi də.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="State, getter-lər, action-lar">
            state reactive data-dır, getter-lər <Code>computed</Code>-dur, action-lar store-a bağlı metodlardır.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Yenə də reactive object-dir">
            ondan primitiv destructure etmək dəyəri kopyalayır; <Code>storeToRefs</Code> işlət.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="$patch və $subscribe">
            <Code>$patch(fn)</Code> bir neçə dəyişikliyi bir kimi tətbiq edir; <Code>$subscribe</Code> hər patch-i (və
            hər birbaşa yazmanı) tipi ilə eşidir.
          </KeyItem>
          <KeyItem swatch="bg-neutral" name="Option və ya setup store">
            option store-larda <Code>state()</Code> var, ona görə <Code>$reset</Code> işləyir. Setup store-larda (ref
            qaytaran funksiya) yoxdur: öz reset-ini yaz.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'useStore()-u setup içində və ya app.use(pinia)-dan sonra çağır, heç vaxt module-un yuxarısında yox.',
            'State və getter-ləri storeToRefs(store) ilə destructure et; action-ları birbaşa store-dan götür.',
            'Subscriber-lər və devtools bir dəyişiklik görməlidirsə, bir neçə key-i $patch(fn) ilə dəyiş.',
            'Setup store-da hər ref-i geri qaytaran reset action-u yaz; $reset yalnız option store-lar üçün var.',
            'İstifadəçiyə aid data-nı module dəyişənlərindən kənarda saxla; server-də hər request üçün bir pinia yarat.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Pinia-dan əvvəl işlədilən store">
            Import zamanı <Code>useCart()</Code> çağıran router guard və ya helper module <Code>app.use(pinia)</Code>-dan
            əvvəl işləyir və xəta atır. Onu ehtiyacı olan funksiyanın içində çağır.
          </Trap>
          <Trap title="Action-lar üzərində storeToRefs">
            <Code>storeToRefs</Code> action-ları buraxır. Action-ları store-un özündən destructure et; onlar bağlıdır, ona
            görə <Code>{'const { add } = cart'}</Code> işləməyə davam edir.
          </Trap>
          <Trap title="Object-lər destructuring-dən sağ çıxır">
            <Code>{'const { items } = cart'}</Code> eyni array proxy-ni saxlayır, ona görə canlı görünür, ta ki{' '}
            <Code>$reset</Code> və ya mənimsətmə array-i əvəz edənə və sənin kopyan köhnəsini göstərənə qədər.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə Node-da real Vue 3.5 və Pinia ilə işləyir. <Code>flush: 'sync'</Code> badge effect-ini count dəyişən
            an yenidən işlədir; komponentlər toplayır. Quiz-lər app əvəzinə <Code>setActivePinia</Code> işlədir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bu logout kodunu approve edərdinmi? Session store setup store-dur. Nə çap olunur?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. Setup store-un state() funksiyası yoxdur, ona görə $reset xəta atır və istifadəçi daxil olmuş qalır. user.value-nu geri qaytaran reset action-u əlavə et və onu çağır."
          />
          <Quiz
            filename="predict.js"
            question="useCart() heç bir pinia olmadan, sonra setActivePinia-dan sonra işləyir. Nə çap olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Aktiv pinia yoxdursa store-u saxlamağa yer yoxdur, ona görə Pinia xəta atır. Pinia aktiv olandan sonra eyni çağırış store-u boş items array-i ilə qurur."
          />
          <Quiz
            filename="predict.js"
            question="add və items store-dan destructure olunur, sonra add iki dəfə işləyir. Nə çap olunur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Action-lar store-a bağlıdır, ona görə destructure olunmuş add yenə cart.items-ə push edir. items kopya yox, eyni array proxy-dir, ona görə o da 2 göstərir. Destructuring yalnız primitivləri kopyalayır."
          />
        </div>
      </Section>
    </Article>
  )
}
