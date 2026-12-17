import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Redux DevTools for Redux Toolkit and Zustand". Technical terms (store, action, reducer,
 * dispatch, state, diff, log, jump, subscribe, middleware…) and code stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'İki store, bir extension',
    caption: 'shop adlı Redux Toolkit store-u və ui adlı Zustand store-u. Heç biri DevTools-dan heç nə import etmir: extension-ın qurduğu global-ı axtarırlar və varsa qoşulurlar.',
  },
  {
    title: 'Axtardıqları global-lar',
    caption: 'configureStore window.__REDUX_DEVTOOLS_EXTENSION_COMPOSE__-u, Zustand-ın devtools()-u window.__REDUX_DEVTOOLS_EXTENSION__-u yoxlayır. redux: true hər iki ada stand-in qurur, ona görə hər iki store instance siyahısında görünür.',
  },
  {
    title: 'Action log-u',
    caption: 'İki click, iki action, üstəgəl @@INIT, store-un başladığı state. Hər sətir bir dispatch-dir, type-ı ilə adlanır: createSlice onları slice/reducer kimi adlandırır, burada cart/added.',
  },
  {
    title: 'Diff: bir action-ın dəyişdiyi',
    caption: '2-ci action-ı seç, Diff tab-ı ondan əvvəlki və sonrakı state-i müqayisə edir: bir element əlavə olunub, total 4-dən 8-ə. State səhvdir? Diff-i səhv görünən ilk action-ı tap.',
  },
  {
    title: 'Əllə dispatch',
    caption: 'Dispatcher yazdığın action-ı app göndərmiş kimi göndərir. Reducer işləyir, subscriber-lər çağırılır və səhifə 11 göstərir: düyməni qurmazdan əvvəl reducer-i yoxlamağın sürətli yolu.',
  },
  {
    title: 'Zamanda geri get',
    caption: '1-ci action-da Jump həmin state-i store-a qaytarır. Log hər sətri saxlayır; səhifə 4 göstərir, çünki store-a subscribe olub və yenidən render edib.',
  },
  {
    title: 'Səhifə niyə ardınca getdi',
    caption: 'shop.subscribe hər dəyişiklikdə, jump da daxil, yenidən render edir. State-i bir dəfə kopyalayıb heç subscribe olmayan UI köhnə rəqəmi göstərməyə davam edir: time travel işləmir, quiz 3 bunu göstərir.',
  },
  {
    title: 'Zustand: anonymous',
    caption: 'ui store-u da görünür, amma action-ı anonymous adlanır: set()-in bildirəcəyi action type-ı yoxdur. set-in üçüncü arqumenti kimi ad ötür və log Redux kimi oxunur.',
  },
]

export const legend = ['indi işdədir', 'sakit duran store, action və ya dəyər', 'səhifənin göstərdiyi state', 'adı olmayan action', 'boşda, ya da geri dönülən sonrakı state']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Redux DevTools store ilə onun reducer-i arasında duran yazıcıdır. Hər dispatch <Term>log</Term>-a düşür: action
          və ondan sonrakı state. Hər action-dan sonrakı state saxlandığı üçün extension istənilən sətir üçün{' '}
          <Term>diff</Term> göstərə, istənilən əvvəlki state-i geri qoya (<Term>jump</Term>) və öz action-larını göndərə
          bilir. Store özü qoşulur: Redux Toolkit-in <Code>configureStore</Code>-u{' '}
          <Code>__REDUX_DEVTOOLS_EXTENSION_COMPOSE__</Code>-u, Zustand-ın <Code>devtools()</Code> middleware-i{' '}
          <Code>__REDUX_DEVTOOLS_EXTENSION__</Code>-u axtarır. Extension yoxdursa, qoşulma da, xərc də yoxdur.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="Instance">
            qoşulan hər store üçün biri, <Code>devTools: {'{ name }'}</Code> və ya devtools-un <Code>{'{ name }'}</Code>-i
            ilə adlanır. Əvvəl düzgününü seç: iki store iki log deməkdir.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Action / State / Diff">
            seçilmiş action-ın payload-u, ondan sonrakı bütöv state və yalnız onun dəyişdiyi.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Jump / slider">
            həmin sətrin state-ini store-a qaytarır. App onu yalnız store dəyişəndə yenidən render edirsə göstərir.
          </KeyItem>
          <KeyItem swatch="bg-neutral" name="Dispatcher">
            yazılmış action-ı store-a, sanki kodun göndərib, göndərir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Log-u oxumaq">
        <p>
          Bug-ı təkrarla, sonra log-u yuxarıdan keç və hər Diff-i oxu. Diff-i səhv görünən ilk action onun reducer-inə (və
          ya onu səhv payload ilə dispatch edən koda) işarə edir. Gözlədiyin, amma görmədiyin action heç dispatch
          olunmayıb; iki dəfə görünən action iki dəfə dispatch olunub. Ekrana həmin state-də baxmaq üçün bug-dan əvvəlki
          sətrə jump et. Store-ların React-ə necə qoşulduğu{' '}
          <LessonLink course="react" slug="external-stores">
            external store-lar
          </LessonLink>{' '}
          dərsindədir; bu dərs extension-ın yazdığını oxumaq haqqındadır.
        </p>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Hər store-a ad ver (Redux Toolkit-də devTools: { name }, Zustand-da devtools(…, { name })) ki, instance siyahısı anlaşılsın.',
            'Diff-i səhv olan ilk action-ı tap; kodu oradan oxu.',
            'Zustand action-larını set-in üçüncü arqumenti ilə adlandır, yoxsa hər sətir anonymous oxunur.',
            'UI-ı store-a subscribe et (react-redux, useSyncExternalStore, zustand-ın hook-ları): useState-dəki kopya jump-ın ardınca getməz.',
            'Action-ları və state-i serializable saxla: funksiyalar, class instance-ları və Map-lər log-da sağ qalmır.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Jump işləyir, səhifə tərpənmir">
            Time travel store-un state-ini əvəz edir və subscriber-lərə xəbər verir. Total-ı öz <Code>useState</Code>-inə
            kopyalayan component subscribe olmayıb, ona görə köhnə rəqəmi saxlayır (quiz 3). Düzəliş{' '}
            <Code>useSyncExternalStore(store.subscribe, …)</Code> və ya react-redux-un <Code>useSelector</Code>-u ilə
            oxumaqdır.
          </Trap>
          <Trap title="Array diff-ləri index-ə görədir">
            Birinci elementi silmək sonrakı hər index-i sürüşdürür, ona görə Diff hər mövqeyi dəyişmiş kimi göstərir (quiz
            2). Bunu üç düzəliş kimi yox, “hər şey bir pillə yuxarı qalxdı” kimi oxu.
          </Trap>
          <Trap title="Production-a da gedir">
            Redux Toolkit DevTools-u default olaraq açır; extension-ı olan hər kəs production state-ini oxuya və ona
            dispatch edə bilər. Bunu istəmirsənsə <Code>devTools: process.env.NODE_ENV !== 'production'</Code> təyin et və
            heç vaxt state-də secret saxlama.
          </Trap>
          <Trap title="Console-un göstərdiyi">
            Nümunə headless Edge-də localhost:5300-də işləyir. <Code>open(…, {'{ redux: true }'})</Code> səhifə
            yüklənməzdən əvvəl <Code>__REDUX_DEVTOOLS_EXTENSION__</Code> və{' '}
            <Code>__REDUX_DEVTOOLS_EXTENSION_COMPOSE__</Code>-a, extension-ın işlətdiyi global-lara stand-in qurur; bu
            extension-ın özü deyil. <Code>page.redux.log()</Code> və <Code>diff()</Code> store-un ona bildirdiyini oxuyur;{' '}
            <Code>jump()</Code> və <Code>dispatch()</Code> store-un özündən keçir. Səhifə mətni Chrome DevTools Protocol
            üzərindən DOM-dan oxunur.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Zustand action-ı indi set-ə üçüncü arqument ötürür. Log nə göstərir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="devtools() set-in üçüncü arqumentini action type kimi bildirir. Onsuz hər sətir anonymous deyir; onunla log Redux log-u kimi oxunur və state-i hansı action-ın sındırdığını ayırd edə bilirsən."
          />
          <Quiz
            filename="predict.js"
            question="Reducer üç elementdən 'tea'-ni silir. Diff həmin action üçün nə göstərir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Diff key-ə görə müqayisə edir, array-in key-ləri isə onun index-ləridir. 0-cı index-i silmək milk və jam-ı bir pillə yuxarı sürüşdürür, ona görə üç mövqeyin hamısı dəyişib: bir silmə, üç sətir."
          />
          <Quiz
            filename="predict.js"
            question="Bu PR-ı təsdiq edərdinmi? Total-ı useState-də saxlayır və hər dispatch-dən sonra təyin edir."
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Xeyr. Klik işləyir, amma component heç subscribe olmayıb, ona görə DevTools 0-a jump edəndə düymə yenə 4 deyir, başqa yerdən gələn dispatch də buraxılır. Əvəzində store-u useSyncExternalStore(shop.subscribe, …) ilə oxu."
          />
        </div>
      </Section>
    </Article>
  )
}
