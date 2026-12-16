import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Performance". Technical terms (proxy, reactive, shallowRef, markRaw, triggerRef, v-memo, effect,
 * render, tracking…) and code stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'reactive ən dibə qədər gedir',
    caption:
      'deep.rows[0].tags-i oxumaq hər səviyyədə proxy qaytarır: array, row, onun tags-i. Hər biri ilk oxunuşda yaradılır və onun üzərindən hər oxuma izlənir. 10 000 row-da xərc budur.',
  },
  {
    title: 'shallowRef bir şeyi izləyir',
    caption:
      'shallowRef(make()) yalnız .value-nu izləyir. Array və row-ları adi object olaraq qalır: proxy yox, oxuyanda izləmə yox. Effect yalnız list.value-dan asılıdır.',
  },
  {
    title: 'İçəridəki dəyişikliklər görünmür',
    caption:
      'id = 2 adi object-ə yazır. Vue bundan xəbər tutmur, ona görə effect yenidən işləmir və ekrandakı hər şey hələ 1 göstərir. shallowRef ilə bu artıq sənin işindir.',
  },
  {
    title: 'triggerRef “dəyişdim” deyir',
    caption:
      'triggerRef(list) list.value-dan asılı hər şeyi, sanki o set olunubmuş kimi işlədir. Effect yenidən işləyir və id 2 oxuyur. Çox daxili dəyişiklikdən sonra bir trigger shallowRef-in mənasıdır.',
  },
  {
    title: '.value-nu əvəz etmək görünür',
    caption:
      'list.value-ya yeni array mənimsətmək adi izlənən yazmadır, ona görə effect təzə row ilə, id 1 ilə yenidən işləyir. Immutable update-lər shallowRef ilə köməksiz işləyir.',
  },
  {
    title: 'markRaw object-i kənarda saxlayır',
    caption:
      'markRaw object-i işarələyir ki, reactive() onu heç vaxt bükməsin. s-in içində o eyni adi object olaraq qalır: reactive deyil, identity qorunur. Onu class instance-ları, map-lər və kitabxana object-ləri üçün işlət.',
  },
  {
    title: 'Dörd row, dörd render',
    caption: 'Mount zamanı hər row bir dəfə render olunur; show() onları sayır. v-memo hər row-un dep-lərini saxlayır, burada yalnız onun seçilmiş olub-olmadığını.',
  },
  {
    title: 'Seçim yerini dəyişir',
    caption:
      'sel = 3 siyahının render-ini trigger edir. Vue hər row üçün əvvəlcə memo-nu müqayisə edir: row 1-inki true-dan false-a, row 3-ünkü false-dan true-ya keçdi, row 2 və 4 hələ false-dur.',
  },
  {
    title: 'Yalnız iki row render olundu',
    caption:
      'Row 2 və 4 köhnə çıxışlarını təkrar işlədir; yalnız 1 və 3 yenidən render olunur: 8 yox, 6. Bir seçilmiş row-u olan minlərlə row-luq siyahıda v-memo hər klikini n render-dən 2-yə endirir.',
  },
]

export const legend = ['indi işləyir', 'sakit duran izlənən data', 'lazım olduğu üçün yenidən işlədi və ya render olundu', 'heç kimin görmədiyi dəyişiklik', 'bükülməyib, izlənmir, buraxılıb']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Vue-nun xərci iki yerdədir: <Term>tracking</Term> (oxuduğun hər object üçün proxy və hər oxuma üçün qeyd olunan
          asılılıq) və <Term>rendering</Term> (asılılıqları dəyişən hər komponent və ya row yenidən render olunur və diff
          edilir). Əksər app-lar heç birini hiss etmir. Böyük siyahılar və böyük data isə hiss edir və alətlərin hər biri
          birini kəsir: <Code>shallowRef</Code> və <Code>markRaw</Code> tracking-i, <Code>v-memo</Code>,{' '}
          <Code>v-once</Code> və kiçik komponentlər rendering-i. Əvvəl ölç: Vue devtools-un performance timeline-ı və
          brauzer profiler-i (Debugging kursu) hansını ödədiyini göstərir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Default olaraq dərin">
            <Code>reactive</Code> və <Code>ref</Code> hər iç object-i lazy şəkildə, oxunanda bükür.
          </KeyItem>
          <KeyItem swatch="bg-neutral" name="İmtina et">
            <Code>shallowRef</Code> yalnız <Code>.value</Code>-nu izləyir; <Code>markRaw</Code> bir object-i həmişəlik
            kənarda saxlayır.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Sonra update-lər sənindir">
            shallow və ya raw object-in içindəki dəyişikliklər görünmür: <Code>.value</Code>-nu əvəz et və ya{' '}
            <Code>triggerRef</Code> çağır.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Render-ləri burax">
            <Code>v-memo</Code> dep-ləri bərabər olduqca subtree-ni təkrar işlədir; komponentlər yalnız oxuduqları props
            və state üçün yenidən render olunur.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Böyük, əsasən oxunan data-nı (API nəticələri, cədvəllər, chart nöqtələri) shallowRef-də saxla və onu dəyişmək əvəzinə əvəz et.',
            'Class instance-larını, map və editor object-lərini və kitabxanaya aid hər şeyi markRaw et.',
            'Uzun siyahılarda hər row-u öz komponentinə qoy və ya row-un çıxışını dəyişən dəyərlərlə dəqiq v-memo işlət.',
            'Törəmə dəyərlər üçün computed işlət ki, hər render-də yenidən hesablanmaq əvəzinə cache-də qalsın.',
            'Minlərlə row-luq siyahıları virtualize et: daha az row render etmək hər birini daha sürətli render etməkdən yaxşıdır.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Dep-i qaçıran v-memo">
            v-memo array-i bərabər olduqca, row-un göstərdiyi başqa bir şey dəyişsə belə, köhnə çıxışı təkrar işlədir.
            Bir dəyəri unut və həmin row xəbərdarlıqsız köhnəlir.
          </Trap>
          <Trap title="Private field-lər və proxy-lər">
            <Code>#private</Code> field-ləri olan class-ın getter-ləri proxy üzərindən işləyəndə <Code>TypeError</Code>{' '}
            atır, çünki <Code>this</Code> proxy-dir. Onu markRaw et.
          </Trap>
          <Trap title="Shallow data-nı dəyişmək">
            shallowRef-in array-inə <Code>push</Code> data-nı dəyişir və heç nəyi yeniləmir. Növbəti əlaqəsiz render onu
            göstərənə qədər hər şey qaydasında görünür.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə Node-da real Vue 3.5 ilə işləyir. Effect run-larını və row render-lərini ölçmək əvəzinə sayır, çünki
            vaxtlar maşından maşına və run-dan run-a dəyişir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bu sürətləndirməni approve edərdinmi? İki todo push olunur. Effect nə görür?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. push shallowRef-in içindəki adi array-i dəyişir, Vue isə onu izləmir: effect heç vaxt yenidən işləmir, ekrandakı siyahı boş qalardı. Yeni array mənimsət (todos.value = [...todos.value, x]) və ya triggerRef(todos) çağır."
          />
          <Quiz
            filename="predict.js"
            question="v-memo olmadan eyni siyahı: seçim 1-dən 3-ə keçir. Cəmi neçə render?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Mount-da dörd. Hər row class-ı üçün sel-i oxuyur, ona görə dəyişiklik bütün siyahını yenidən render edir və show() dörd row üçün yenə işləyir: səkkiz. v-memo ilə altı olardı."
          />
          <Quiz
            filename="predict.js"
            question="Player vaxtını #private field-də saxlayır. markRaw ilə və onsuz nə olur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="a.player proxy-dir, ona görə getter this proxy olaraq işləyir və onda #time yoxdur: TypeError. markRaw b-də real instance-ı saxlayır, getter onun üzərində işləyir və 0 qaytarır."
          />
        </div>
      </Section>
    </Article>
  )
}
