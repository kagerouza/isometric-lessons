import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Render and commit". Technical terms (render, commit, fiber, element, DOM,
 * props, state, ref, effect, layout effect…) stay in English, as do code and scene labels.
 */

export const steps: StepCopy = [
  {
    title: 'root.render(<App />)',
    caption:
      'React fiber tree saxlayır: hər component və hər host tag üçün bir uzunömürlü obyekt. O, props, state və DOM node-una pointer saxlayır. Hələlik boşdur.',
  },
  {
    title: 'Render phase: App',
    caption: 'React <App /> üçün fiber yaradır və App-i çağırır. Render phase yalnız component-ləri çağırır və fiber-lər qurur. Səhifəyə toxunmur.',
  },
  {
    title: 'Element-lər fiber-ə çevrilir',
    caption:
      'App element-lər qaytardı: üç child-ı olan <div>. React hər element-i type və props-u olan fiber-ə çevirir. Element obyektləri artıq atıla bilər, fiber-lər qalır.',
  },
  {
    title: 'Title render olur',
    caption: 'React Title-a enir və onu çağırır. O, document-i oxuyur və <h1> tapmır: hələ heç nə commit olunmayıb.',
  },
  {
    title: 'Render phase bitdi',
    caption: 'Title-ın <h1>-i fiber alır, sonra p və button gəzilir. React onların DOM node-larını kənarda hazırlayır, amma document hələ toxunulmazdır.',
  },
  {
    title: 'Commit phase',
    caption: 'İndi React nəticəni bir sinxron keçiddə tətbiq edir: hazır <div> bütün child-ları ilə birlikdə səhifəyə birdəfəlik qoyulur.',
  },
  {
    title: 'Layout effect DOM-u görür',
    caption: 'useLayoutEffect commit-dən dərhal sonra, brauzer ekranı çəkməzdən əvvəl işləyir. <h1> artıq document-dədir və "Count 0" oxuyur.',
  },
  {
    title: 'Klik: setN(1)',
    caption: 'Klik App-in fiber-inə update qoyur. Fiber tree və DOM hələ n = 0-ı təsvir edir.',
  },
  {
    title: 'App yenidən render olur',
    caption: 'React App-i n = 1 ilə çağırır. O, tamamilə yeni element-lər qaytarır. Bu dəfə fiber-lər artıq var, ona görə React yaratmaq əvəzinə müqayisə edir.',
  },
  {
    title: 'Eyni type, eyni fiber',
    caption:
      'Yeni <div> element-i köhnə div fiber-inin yerində, eyni type ilə durur. React həmin fiber-in props-unu yeniləyir və onu DOM node-u ilə birlikdə saxlayır. Yazılası heç nə yoxdur.',
  },
  {
    title: 'Title render olur, DOM köhnədir',
    caption: 'Title "Count 1" text-ini alır və işləyir. Document hələ "Count 0" deyir: render phase heç vaxt DOM-u dəyişmir, update-in ortasında belə.',
  },
  {
    title: '<h1>-i müqayisə et',
    caption: 'h1 fiber-i də təkrar istifadə olunur. Köhnə və yeni props-un müqayisəsi bir fərq göstərir: children "Count 0"-dan "Count 1"-ə keçdi. React fiber-i update üçün işarələyir.',
  },
  {
    title: 'p və button: dəyişiklik yoxdur',
    caption:
      '<p>static</p> bərabər çıxır. Button yeni onClick funksiyası aldı, amma React handler-ləri DOM atributlarında yox, fiber-də saxlayır, ona görə burada da yazılası heç nə yoxdur.',
  },
  {
    title: 'Commit: tək mətn yazısı',
    caption: 'Commit yalnız işarələnmiş fiber-ləri gəzir. Bir DOM əməliyyatı baş verir: h1-in mətni "Count 1" olur. div, p və button node-ları əvvəlki obyektlərdir.',
  },
  {
    title: 'Layout effect: "Count 1"',
    caption: 'Effect commit-dən sonra işləyir və yeni mətni görür. Render nəyin dəyişməli olduğunu hesabladı, commit isə dəyişdi.',
  },
]

export const legend = ['fokusda / DOM yazısı', 'bu dəfə render olub', 'təkrar istifadə, yazı yoxdur', 'state update növbədə']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Code>setState</Code>-dən ekrana çatmaq qaydaları çox fərqli olan iki phase tələb edir. React bu zaman üç növ
          şeyi bir-birindən ayrı saxlayır:
        </p>
        <KeyList>
          <KeyItem swatch="bg-muted" name="Element-lər">
            component-lərinin qaytardığı qısaömürlü obyektlər. Hər render-də yeni dəst, sonra atılır.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Fiber-lər">
            React-in öz uzunömürlü tree-si, hər component və ya host tag üçün bir node. Fiber type-ı, cari props-u, hook
            state-ini və DOM node-una pointer-i saxlayır. Element-lər fiber-lərlə müqayisə olunur.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="DOM">
            document-dəki real node-lar. Yalnız host fiber-lərin (<Code>div</Code>, <Code>h1</Code>…) birinə sahibdir.
          </KeyItem>
        </KeyList>
        <p>
          <Term>Render phase</Term> component-ləri çağırır və fiber-ləri gəzir, hər yeni element-i eyni mövqedəki fiber ilə
          müqayisə edir və DOM dəyişikliyi lazım olan fiber-ləri işarələyir. Səhifəyə heç nə yazmır, ona görə React onu
          dayandıra, yenidən başlada və ya ata bilər. <Term>Commit phase</Term> isə işarələnmiş dəyişiklikləri bir sinxron
          keçiddə tətbiq edir və layout effect-ləri işlədir. Onu kəsmək olmur, ona görə istifadəçi heç vaxt yarımçıq
          yenilənmiş səhifə görmür.
        </p>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Eyni mövqedə eyni type: React fiber-i və onun DOM node-unu saxlayır, yalnız props-u müqayisə edir.',
            'Eyni mövqedə fərqli type: köhnə fiber, onun DOM-u və altındakı bütün child-lar məhv edilir və yenidən qurulur.',
            'Render phase heç vaxt DOM-a yazmır. Orada DOM-u oxusan, əvvəlki commit-i görərsən.',
            'Commit yalnız dəyişikliyi olan fiber-lərə toxunur. Dəyişməyən node-lar yenidən yaradılmır, yerləşdirilmir, heç yenidən set də olunmur.',
            'useLayoutEffect commit-dən dərhal sonra, paint-dən əvvəl işləyir; useEffect daha gec. Hər ikisi commit olunmuş DOM-u görür.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Render zamanı DOM-u və ya ref-ləri oxumaq">
            Render zamanı <Code>ref.current</Code> və <Code>document.querySelector</Code> son commit-i göstərir, mount-da isə
            heç nə. Ölçməni <Code>useLayoutEffect</Code>-də et.
          </Trap>
          <Trap title="Wrapper-i dəyişmək state-i məhv edir">
            Child-ın ətrafındakı <Code>{'<div>'}</Code>-i <Code>{'<section>'}</Code>-a dəyişmək kosmetik görünür, amma type
            dəyişdi, ona görə React bütün subtree-ni unmount edir: input-lar mətnini itirir, effect-lər cleanup olunur, DOM
            node-ları əvəzlənir. Wrapper type-ını sabit saxla, əvəzinə className-i dəyiş.
          </Trap>
          <Trap title="Render işi DOM işi deyil">
            Tez-tez re-render olan yavaş app adətən commit-də yox, render phase-də (component-ləri çağırarkən) yavaşdır.
            Component yüz dəfə re-render olub heç nə commit etməyə bilər. DOM-u günahlandırmazdan əvvəl profil et.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="İki phase, üç component: log-lar hansı ardıcıllıqla gəlir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Əvvəl bütün render phase bitir: App, sonra hər Leaf. Sonra commit işləyir və layout effect-lər bütün DOM yerində olduqdan sonra əvvəl child-da, ən sonda parent-də işləyir."
          />
          <Quiz
            question="Hər dəfə eyni <button>-dırmı?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Eyni mövqedə eyni type, ona görə React fiber-i və onun göstərdiyi DOM node-unu saxlayır. Hər klik yalnız button-un mətnini yenidən yazır; DOM node-un özü heç vaxt əvəzlənmir."
          />
          <Quiz
            question="Wrapper-i dəyişmək: klikdə nə log olunur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Field kodunda eyni yerdədir, amma onun parent fiber-inin type-ı div-dən section-a dəyişdi. React div subtree-sini, Field daxil, məhv edir və təzəsini qurur: cleanup, sonra yeni mount."
          />
        </div>
      </Section>
    </Article>
  )
}
