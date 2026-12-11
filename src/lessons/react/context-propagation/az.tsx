import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Context propagation". Technical terms (context, provider, consumer, value,
 * component, props, state, render, memo, commit, Object.is…) stay in English, as do code and scene labels.
 */

export const steps: StepCopy = [
  {
    title: 'İki context obyekti',
    caption:
      'createContext default value-su olan context obyekti yaradır. Default yalnız yuxarısında uyğun provider olmayan component üçün işlənir.',
  },
  {
    title: 'App render olur',
    caption: 'root.render(<App />) App-i çağırır. O, useState-dən theme = "light" oxuyur və log yazır.',
  },
  {
    title: 'App iki provider qaytarır',
    caption:
      'Theme "light", User isə "Ada" value-su alır. Altdakı hər component, nə qədər dərində olsa da, istədiyi context-in ən yaxın provider-ini oxuyur.',
  },
  {
    title: 'Page render olur',
    caption: 'Page memo ilə bükülüb, amma mount zamanı müqayisə üçün köhnə props yoxdur, ona görə render olur və Label ilə Avatar-ı qaytarır.',
  },
  {
    title: 'Label Theme-i oxuyur',
    caption: 'useContext(Theme) yuxarıya, ən yaxın Theme provider-inə çıxır və "light" qaytarır. Həm də Label-i həmin provider-ə subscribe edir.',
  },
  {
    title: 'Avatar User-i oxuyur',
    caption: 'Avatar başqa context istəyir, User, ona görə "Ada" alır və yalnız User provider-indən asılıdır.',
  },
  {
    title: 'Commit',
    caption: 'Render bitdi və React DOM-u yazır: boş button, <p>light</p> və <b>Ada</b>.',
  },
  {
    title: "Klik: setTheme('dark')",
    caption: 'Klik App-də state update növbəyə qoyur. Render həmin state-in sahibi olan App-dən başlayır, başqa heç yerdən yox.',
  },
  {
    title: 'App yenidən render olur',
    caption: 'App yenidən işləyir və theme = "dark" oxuyur. Eyni ağacı qaytarır, sadəcə Theme provider-inin value-su yenidir.',
  },
  {
    title: 'Theme value-su dəyişdi',
    caption:
      'React provider value-sunu Object.is ilə müqayisə edir: "light" və "dark" fərqlidir. Ağacda Theme oxuyan component-ləri axtarır və Label-i işarələyir. User hələ "Ada"-dır, orada heç nə dəyişmir.',
  },
  {
    title: 'memo Page-i keçir',
    caption:
      'Page-in props-u yoxdur, memo uyğun gəlir və Page işləmir. Amma React burada dayanmır: altında işarələnmiş component var, ona görə aşağı getməyə davam edir.',
  },
  {
    title: 'Label yenidən render olur',
    caption:
      'Label render olur və useContext indi "dark" qaytarır. Context dəyişikliyi memo divarından düz keçdi: memo yalnız props-u müqayisə edir, context isə prop deyil.',
  },
  {
    title: 'Avatar-a toxunulmur',
    caption:
      'Avatar yalnız User oxuyur, onun value-su dəyişməyib, parent-i Page də keçildi. Onu heç nə işarələmir, ona görə son nəticəsi qalır. Ayrı context-lər ona ayrı update-lər verdi.',
  },
  {
    title: 'Commit: tək mətn dəyişikliyi',
    caption: 'Yalnız <p> "light"-dan "dark"-a dəyişir. Dörd component-dən ikisi render oldu və onlardan yalnız biri consumer idi.',
  },
]

export const legend = ['indi render olur', 'bu dəfə render olub', 'keçilib, nəticə saxlanıb', 'update növbədə / value dəyişib']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>Provider</Term> bir context üçün value saxlayan component-dir. <Term>Consumer</Term> onun altında həmin
          context üçün <Code>useContext</Code> (və ya <Code>use</Code>) çağıran istənilən component-dir. Oxumaq
          consumer-i yuxarıdakı ən yaxın provider-ə subscribe edir, arada neçə component olmasından asılı olmayaraq.
        </p>
        <p>Provider value ilə render olanda React onu əvvəlki ilə müqayisə edir:</p>
        <KeyList>
          <KeyItem swatch="bg-micro" name="Eyni value (Object.is)">
            yaymağa heç nə yoxdur. Consumer-lər yalnız başqa səbəb olanda render olur.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Yeni value">
            React subtree-ni gəzir, bu context-i oxuyan hər component-i tapır və render üçün planlaşdırır, hətta
            dayanmış <Code>memo</Code> component-in altında olsa belə.
          </KeyItem>
        </KeyList>
        <p>
          Yəni context props ilə ötürülmür. O, provider-dən birbaşa oxuyanlara gedən yan kanaldır və yalnız props-u
          müqayisə edən <Code>memo</Code> onu dayandıra bilmir.
        </p>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Consumer yuxarıdakı məhz həmin context-in ən yaxın provider-ini oxuyur, yoxdursa createContext default-unu.',
            'Provider value-su dəyişəndə altındakı həmin context-in bütün consumer-ləri render olur, özü-özlüyündə başqa heç nə.',
            'Provider ilə consumer arasındakı memo consumer-i dayandırmır; yalnız context oxumayan component-ləri dayandırır.',
            'Müqayisə value üzərində Object.is-dir. Render zamanı yaradılan obyekt hər dəfə yeni value-dur.',
            'Component-lər yalnız oxuduqları context-lər üçün yenidən render olur. Böyük context-i bir neçəyə bölmək kimin yeniləndiyini daraldır.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Inline obyekt value bütün consumer-ləri render edir">
            <Code>{'<Ctx value={{ user, setUser }}>'}</Code> provider-in sahibi hər render olanda yeni obyekt qurur, ona
            görə bütün consumer-lər də render olur, memo ilə bükülənlər də. Obyekti <Code>useMemo</Code> ilə saxla və ya
            primitive ötür.
          </Trap>
          <Trap title="Bir böyük context hamını subscriber edir">
            Theme, user və cart bir obyektdə yaşayırsa, yalnız theme lazım olan component cart dəyişəndə də render olur.
            Onları böl: öz cədvəli ilə dəyişən hər şey üçün ayrı context, və ya state-i setter-lərdən ayır.
          </Trap>
          <Trap title="Provider-dən yuxarıdakı consumer default alır">
            useContext yalnız yuxarı baxır, aşağı və ya yana yox. Provider-dən kənarda, ya da provider-i render edən
            component-in özündə oxunan context <Code>createContext</Code> default-unu alır və update-ləri heç vaxt görmür.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="Inline obyekt value: Name neçə dəfə render olur?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="App-in hər render-i yeni { user: 'Ada' } obyekti yaradır. Object.is fərqli value görür, ona görə React bütün consumer-ləri yenidən render edir; context prop olmadığı üçün memo kömək etmir. Mount və iki klik: üç render."
          />
          <Quiz
            question="Provider-in içi və çölü: nə log olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="İçəridəki Show ən yaxın Lang provider-ini oxuyur. Çöldəkinin yuxarısında provider yoxdur, ona görə default 'en' alır. Klikdə o da render olur, amma yalnız parent-i App render olduğu üçün, və yenə 'en' oxuyur."
          />
          <Quiz
            question="Value memo olunub: Name neçə dəfə render olur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="user 'Ada' qaldıqca useMemo eyni obyekti qaytarır, ona görə provider value-su Object.is-dən keçir. Name props-suz memo component-dir və context dəyişməyib: mount-dan sonra onu render edəcək yol yoxdur."
          />
        </div>
      </Section>
    </Article>
  )
}
