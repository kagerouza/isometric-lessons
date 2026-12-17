import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "React DevTools: the component tree". Technical terms (component, props, hook, state, owner,
 * parent, fiber, commit, render, memo…) and code stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Üç component, bir səhifə',
    caption: 'Cart miqdarı və memo olunmuş total-ı saxlayır. O, Card render edir və onun içinə children kimi button və Price qoyur. Brauzer yalnız section, button və b görür.',
  },
  {
    title: 'React-in axtardığı hook',
    caption: 'React yüklənəndə window.__REACT_DEVTOOLS_GLOBAL_HOOK__-u yoxlayır və hər commit-i ona bildirir. Bu global-ı extension qurur; react: true eyni adda stand-in qurur.',
  },
  {
    title: 'Ağac: yalnız component-lər',
    caption: 'Components tab-ı component-ləri harada render olunduqlarına görə iç-içə göstərir. section, button və b default filter ilə gizlənir; DOM node-ları Elements-dədir.',
  },
  {
    title: 'Hook-lar, sırası ilə',
    caption: 'Cart-ı seç, sağ bölmə hook-larını çağırış sırası ilə göstərir: useState dəyəri, sonra useMemo nəticəsi. Real DevTools hər hook-u adlandırır; burada index ilə State və Memo kimi çap olunur.',
  },
  {
    title: 'Props, alındığı kimi',
    caption: 'Price-ı seç və onun həqiqətən aldığı props-u gör: value 4-dür. Component səhv şey göstərəndə bu, ilk sualı cavablayır: ona səhv dəyər verilib?',
  },
  {
    title: 'Owner: onu kim yaradıb',
    caption: 'DevTools-dakı “rendered by” owner-ləri göstərir: kodunda <Price … /> yazan component-lər. Bu Cart-dır, yəni value oradan gəlir və səhvdirsə ora bax.',
  },
  {
    title: 'Parent: harada render olunur',
    caption: 'Ağacda Price Card-ın altındadır, onun parent-i. Card yalnız {children} qoydu; value-nu heç görmədi. Data üçün owner-in, layout üçün parent-in arxasınca get.',
  },
  {
    title: 'State-i canlı dəyiş',
    caption: 'DevTools-da hook dəyərinə iki dəfə klik et və 5 yaz. Bu renderer-in overrideHookState-ini çağırır, React Cart-ı həqiqətən yenidən render edir və səhifə 20 AZN göstərir.',
  },
  {
    title: 'Memo da ardınca getdi',
    caption: 'useMemo yeni miqdardan yenidən hesablandı. Beləliklə edit qutusu klikləyib çatmağın çətin olduğu state-i yoxlamağın sürətli yoludur: boş səbət, xəta, 99 element.',
  },
]

export const legend = ['indi işdədir', 'sakit duran component və ya node', 'dəyişib, səhifənin indi göstərdiyi', 'Components filter-i ilə gizlənib']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          DOM React-in yaratdığıdır; <Term>fiber tree</Term> isə React-in onu yaratmaq üçün saxladığıdır: hər component
          üçün bir giriş, props-u, hook-ları və onu kimin yaratdığı ilə. React DevTools bu ağacı oxuyur. Bunu bacarır,
          çünki React yüklənəndə <Code>window.__REACT_DEVTOOLS_GLOBAL_HOOK__</Code>-u yoxlayır və hər commit-i ona bildirir.{' '}
          <Term>Components</Term> tab-ı ekrandakı bu ağacdır; sağ bölmə bir component-in içidir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="Ağac">
            yalnız component-lər, harada render olunduqlarına görə iç-içə. DOM node-ları default olaraq süzülür (dişli
            ikonu onları göstərməyə imkan verir); list elementlərinin yanında key-lər görünür.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="props">
            component-in son render-də aldığının eynisi. Funksiyalar <Code>ƒ name()</Code>, element-lər{' '}
            <Code>&lt;Name /&gt;</Code> kimi görünür.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="hooks">
            çağırış sırası ilə, cari dəyərləri ilə. Dəyəri dəyişmək üçün ona iki dəfə klik et, React onunla yenidən render
            edir.
          </KeyItem>
          <KeyItem swatch="bg-neutral" name="rendered by">
            owner-lər: bu element-i öz JSX-ində yazan component, sonra onun owner-i, root-a qədər. Ağacda gördüyün parent
            ilə eyni deyil.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Components tab-ını oxumaq">
        <p>
          Ekrandan başla: picker (yuxarı solda) və ya sağ klik → Inspect, sonra göz formalı düymə DOM node-dan onun
          component-inə keçir. Əvvəl props-u oxu: dəyər orada artıq səhvdirsə, bug yuxarıdadır və “rendered by” onu hansı
          component-in ötürdüyünü deyir. Props düzdürsə, hook-ları oxu. Tez klikləyib çata bilmədiyin ekrana (boş siyahı,
          xəta, uzun ad) çatmaq üçün state dəyərini dəyiş. <Code>&lt;&gt;</Code> düyməsi component-in source-unu
          Sources-da açır. Component-in ümumiyyətlə niyə render olunduğu Profiler-in işidir, növbəti dərs; React-in
          tabe olduğu qaydalar{' '}
          <LessonLink course="react" slug="why-rerender">
            component-lər niyə yenidən render olunur
          </LessonLink>{' '}
          dərsindədir.
        </p>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Component-i səhifədən tap: DOM node-u inspect et, sonra onun component-inə keç.',
            'Hook-lardan əvvəl props-u yoxla: səhv prop bug-ın bu component-də yox, owner-də olduğunu bildirir.',
            'Data-nın haradan gəldiyini tapmaq üçün “rendered by”-ın (owner-in) arxasınca get; ağacdakı parent yalnız harada görünəcəyini həll edir.',
            'Edge case-ləri yoxlamaq üçün hooks bölməsində state-i dəyiş, sonra düzəlişi kodda yaz: dəyişiklik reload-da itir.',
            'Component-lərə ad ver: memo() və ya export default içindəki anonim arrow-lar Anonymous kimi görünür.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Bu prop-u parent ötürməyib">
            <Code>{'{children}'}</Code> render edən layout component-i ağacda öz children-ının üstündə durur, amma onların
            props-unu heç görmür. Quiz 2-dəki Avatar Panel-in içindədir və Header tərəfindən yaradılıb: Header-ə bax.
          </Trap>
          <Trap title="Hər yerdə Anonymous">
            <Code>memo(() =&gt; …)</Code> və <Code>export default () =&gt; …</Code>-un göstəriləcək adı yoxdur, ona görə ağac
            Anonymous ilə dolur və axtarış onları tapa bilmir. Adlı funksiya heç nəyə başa gəlmir.
          </Trap>
          <Trap title="Hook adları burada sadələşdirilib">
            Real React DevTools hook-ları API-yə görə adlandırır (State, Memo, Callback, Ref, Effect, Context…) və
            dəyişənin adını (<Code>qty</Code>) göstərmək üçün source-unu parse edə bilir. Stand-in yalnız React-in
            saxladığından növü təxmin edir, ona görə onun label-larını təxmini say; index və dəyər dəqiqdir.
          </Trap>
          <Trap title="Console-un göstərdiyi">
            Nümunə headless Edge-də localhost:5300-də işləyir. <Code>open(…, {'{ react: true }'})</Code> səhifə
            yüklənməzdən əvvəl <Code>__REACT_DEVTOOLS_GLOBAL_HOOK__</Code>-a, extension-ın işlətdiyi global-a stand-in
            qurur; bu extension-ın özü deyil. <Code>page.react.tree()</Code> və <Code>inspect()</Code> React-in bildirdiyi
            fiber tree-ni gəzir, <Code>setState()</Code> isə edit qutusu kimi renderer-in{' '}
            <Code>overrideHookState</Code>-ini çağırır. Səhifə mətni Chrome DevTools Protocol üzərindən DOM-dan gəlir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Components tab-ı bu siyahı üçün nə göstərir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Yalnız component-ləri: main, ul və li DOM node-larıdır və süzülür. Hər Row öz key-ini göstərir, ona görə list elementlərini bir-birindən ayıra və dəyişməməli olduğu halda dəyişən key-i görə bilərsən."
          />
          <Quiz
            filename="predict.js"
            question="Avatar Panel-in içində render olunur. DevTools onun owner-ləri kimi kimi göstərir, parent-i kimdir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="<Avatar />-u öz JSX-ində Header yazıb, ona görə onun owner-i Header-dir, Header-in owner-i isə App. Panel yalnız children render edib, ona görə ağacda parent-dir, amma owner deyil. Props owner-lərdən gəlir."
          />
          <Quiz
            filename="predict.js"
            question="Bu PR-ı təsdiq edərdinmi? Row-ları memo(() => …) ilə bükür."
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Bu halda yox. Arrow-un adı yoxdur, ona görə DevTools və Profiler hər row üçün Anonymous göstərir və axtarış onları tapmır. function Row(…) {…} elan et, memo(Row) export et və ağac yenə Row oxuyur."
          />
        </div>
      </Section>
    </Article>
  )
}
