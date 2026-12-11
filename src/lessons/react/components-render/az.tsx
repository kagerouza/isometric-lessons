import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Components, elements and renders". Technical terms (component, element,
 * props, state, render, re-render, commit, DOM, JSX, hook…) stay in English, as do code and scene labels.
 */

export const steps: StepCopy = [
  {
    title: 'root.render(<App />)',
    caption: '<App /> App-i çağırmır. O, kiçik bir obyekt, { type: App, props: {} }, qurur və React-ə verir. Hələ heç nə işləməyib.',
  },
  {
    title: 'React App-i çağırır',
    caption: 'Render React-in sənin funksiyanı çağırmasıdır. App yuxarıdan aşağı işləyir: useState name = "Ada" verir, sonra log yazır.',
  },
  {
    title: 'JSX obyekt yaradır',
    caption:
      '<Greeting name={name} /> { type: Greeting, props: { name: "Ada" } } qaytaran funksiya çağırışına compile olunur. Greeting özü hələ işləməyib.',
  },
  {
    title: 'Element-in içinə bax',
    caption:
      'el.type Greeting funksiyasının özüdür, el.props isə adi obyektdir. Element data-dır: onu log edə, saxlaya və ya ötürə bilərsən.',
  },
  {
    title: 'App tree qaytarır',
    caption: '<main> element-i el-i child kimi bükür. App bitdi: qaytardığı şey UI-ın özü deyil, onun təsviridir.',
  },
  {
    title: 'React Greeting-i çağırır',
    caption:
      'React tree-ni gəzir. <main>-in type-ı string-dir, çağırılası heç nə yoxdur. Greeting funksiyadır, ona görə React onu props-ları ilə çağırır.',
  },
  {
    title: 'Greeting <h1> qaytarır',
    caption: 'Daha bir element: { type: "h1", props: { children: ["Hello, ", "Ada"] } }. Yalnız h1 kimi host tag-lar qaldı, render tamamlandı.',
  },
  {
    title: 'Commit',
    caption: 'İndi React host element-ləri real DOM node-larına çevirir: bir <main>, bir <h1>. Component-lər heç vaxt DOM-a çatmır, yalnız onların nəticəsi çatır.',
  },
  {
    title: "Klik: setName('Lin')",
    caption: 'Klik handler-i React-dən App-in state-ini yeniləməyi istəyir. React bunu növbəyə qoyur və render planlaşdırır. Hələ heç nə yenidən işləmir.',
  },
  {
    title: 'React App-i yenidən çağırır',
    caption:
      'Re-render ilk render ilə eyni şeydir: App-in təzə çağırışı. Bu dəfə useState "Lin" qaytarır. Köhnə element-lər atılır.',
  },
  {
    title: 'Tamamilə yeni element obyektləri',
    caption: '11-ci sətir yenidən işləyir və name: "Lin" ilə yeni obyekt qurur. Hər render tam yeni təsvir yaradır; heç nə yerində dəyişdirilmir.',
  },
  {
    title: 'Greeting yenidən işləyir',
    caption: 'App yeni element-i saxlayan yeni <main> qaytardı və React Greeting-i yeni props ilə çağırır. O, təzə <h1> element-i qaytarır.',
  },
  {
    title: 'Commit: tək mətn dəyişikliyi',
    caption:
      'React yeni təsviri köhnəsi ilə müqayisə edir. Eyni tag-lar, eyni yerlər, ona görə hər iki DOM node-unu saxlayır və yalnız "Ada" mətnini "Lin"-ə dəyişir.',
  },
]

export const legend = ['element obyekti', 'indi çağırılır', 'bu dəfə çağırılıb', 'state update növbədə']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>Üç söz daim qarışdırılır. Onları ayrı saxla, React-in çox hissəsi sirr olmaqdan çıxacaq.</p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Component">
            props alan və UI-ın bir hissəsinin təsvirini qaytaran adi funksiya. Sən yazırsan, React çağırır.
          </KeyItem>
          <KeyItem swatch="bg-muted" name="Element">
            JSX-in nəticəsi: <Code>{'{ type: Greeting, props: { name: "Ada" } }'}</Code> kimi kiçik dondurulmuş obyekt.{' '}
            <Code>type</Code> ya string-dir (<Code>'h1'</Code>, host tag), ya da sənin component funksiyan. Onu yaratmaq heç
            nəyi çağırmır.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Render">
            React-in element-lərini almaq üçün component funksiyanı çağırması, sonra qaytarılan element-lərə girib həmin
            component-ləri də çağırması, ta ki yalnız host tag-lar qalana qədər.
          </KeyItem>
        </KeyList>
        <p>
          <Term>Re-render</Term> ayrı mexanizm deyil. Bu, cari props və state ilə eyni çağırışın təkrarıdır və tam yeni
          obyektlər tree-si yaradır. Sonra React bu tree-ni əvvəlki ilə müqayisə edir və DOM-u yalnız fərqli yerlərdə
          dəyişir. Bu son hissə commit-dir və ayrı phase-dir.
        </p>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            <>
              JSX funksiya çağırışı üçün sintaksis şəkəridir: <Code>{'<Greeting name="Ada" />'}</Code>{' '}
              <Code>{"jsx(Greeting, { name: 'Ada' })"}</Code> olur və obyekt qaytarır.
            </>,
            '<Greeting /> yazmaq Greeting-i heç vaxt işə salmır. Onu nə vaxt və ümumiyyətlə çağırıb-çağırmamağı React həll edir.',
            'Hər render funksiyanı əvvəldən çağırır və yeni element obyektləri qurur. Köhnələri dəyişdirilmir, atılır.',
            'Component-in tree-də göründüyü hər yer öz state-i olan ayrı instance-dır, funksiya eyni olsa belə.',
            'Render təsvir yaradır, commit DOM-u dəyişir. DOM yalnız host tag-ları görür, component-lərini heç vaxt.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Component-i funksiya kimi çağırmaq">
            <Code>{'{Badge()}'}</Code> Badge-i elə indi, parent-in render-i içində işlədir. React heç vaxt Badge element-i
            görmür, ona görə içindəki hook-lar parent-ə aid olur və onu keçmək, key vermək və ya ayrıca state vermək
            mümkün olmur. Həmişə <Code>{'<Badge />'}</Code> yaz.
          </Trap>
          <Trap title="Component-i başqa component-in içində təyin etmək">
            <Code>App</Code>-in içində yazılmış <Code>function Row()</Code> App-in hər render-ində yeni funksiyadır.
            Element-in <Code>type</Code>-ı dəyişir, ona görə React hər dəfə Row-un DOM-unu və state-ini atır.
            Component-ləri module səviyyəsində təyin et.
          </Trap>
          <Trap title="Render gövdəsində side effect-lər">
            Render sadəcə çağırış olduğu üçün React component-i gözlədiyindən tez-tez çağıra bilər. Development-də{' '}
            <Term>StrictMode</Term> (yalnız dev) bunu üzə çıxarmaq üçün hər component-i qəsdən iki dəfə çağırır. Gövdəni
            təmiz saxla; side effect-ləri event handler-lərə və ya effect-lərə köçür.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="İki element, biri render olunur: Hi neçə dəfə işləyir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="a və b-ni yaratmaq sadəcə iki obyekt qurur. App a-nı saxlayan tree qaytarır, ona görə React həmin element üçün Hi-ı çağırır. b tree-yə heç vaxt qoyulmur, sadəcə garbage collect olunur."
          />
          <Quiz
            question="Bir funksiya, iki instance: klikdə nə render olur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="İki <Counter> element-i fərqli mövqelərdədir, ona görə React hər biri üçün ayrı state saxlayır. #a-ya klik yalnız həmin instance-ı yeniləyir və React ondan aşağı render edir. App və Counter b çağırılmır."
          />
          <Quiz
            question="Çağırış və JSX: log-lar hansı ardıcıllıqla gəlir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Badge() adi funksiya çağırışıdır, ona görə dərhal, App start və App end arasında işləyir. <Badge /> isə yalnız element yaradır; React Badge-i sonra, App qayıtdıqdan sonra çağırır."
          />
        </div>
      </Section>
    </Article>
  )
}
