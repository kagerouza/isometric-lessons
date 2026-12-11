import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Why components re-render". Technical terms (render, re-render, component,
 * props, state, memo, commit, DOM, Object.is…) stay in English, as do code and scene labels.
 */

export const steps: StepCopy = [
  {
    title: 'root.render(<App />)',
    caption: 'React root-dan başlayır. Hələ heç nə yoxdur: heç bir component işləməyib və səhifə boşdur.',
  },
  {
    title: 'App render olur',
    caption: 'Component-i render etmək onu çağırmaq deməkdir. App yuxarıdan aşağı işləyir, useState-dən count = 0 oxuyur və log yazır.',
  },
  {
    title: 'App təsvir qaytarır',
    caption:
      'JSX sadəcə props-ları ilə birlikdə üç element obyektidir. React hələ Counter, Sidebar və Footer-i çağırmayıb; onlara bir-bir baş çəkəcək.',
  },
  {
    title: 'Counter render olur',
    caption: 'Counter count = 0 ilə çağırılır və <button> təsviri qaytarır.',
  },
  {
    title: 'Sidebar render olur',
    caption: 'Sidebar heç bir props almır. İlk render-də hər şey bir dəfə işləyir.',
  },
  {
    title: 'Footer render olur',
    caption: 'Footer memo ilə bükülüb, amma mount zamanı müqayisə üçün köhnə props yoxdur, ona görə o da render olur.',
  },
  {
    title: 'Commit',
    caption: 'Render phase bitdi və React commit edir: üç DOM node-u birdəfəlik yaradır. Səhifə yalnız indi dəyişir.',
  },
  {
    title: 'Klik: setCount(1)',
    caption: 'Klik add-i, o da setCount(count + 1)-i çağırır. React update-i App-in növbəsinə qoyur və render planlaşdırır. Hələ heç nə yenidən işləməyib.',
  },
  {
    title: 'App yenidən render olur',
    caption: 'App yenidən çağırılır və indi count = 1 oxuyur. App render olduğu üçün qaytardığı hər child default olaraq render olur.',
  },
  {
    title: 'Counter yenidən render olur',
    caption: 'Onun count prop-u 0-dan 1-ə dəyişdi, ona görə bu render lazımdır: button yeni rəqəmi göstərməlidir.',
  },
  {
    title: 'Sidebar onsuz da render olur',
    caption:
      'Sidebar-ın props-u yoxdur və onunla bağlı heç nə dəyişməyib, amma parent-i render olduğu üçün yenidən işləyir. Bu bug deyil, default davranışdır.',
  },
  {
    title: 'memo Footer-i keçir',
    caption:
      'memo yeni props-ları köhnələri ilə Object.is vasitəsilə müqayisə edir. İkisi də boşdur, ona görə React son nəticəni təkrar istifadə edir və Footer-i, eləcə də altındakı hər şeyi keçir.',
  },
  {
    title: 'Commit: tək mətn dəyişikliyi',
    caption:
      'React yeni nəticəni köhnəsi ilə müqayisə edir. Yalnız button-un mətni fərqlənir, ona görə DOM-a yeganə yazı odur. Sidebar render oldu, amma onun <aside>-ına toxunulmadı.',
  },
]

export const legend = ['indi render olur', 'bu dəfə render olub', 'memo keçib', 'state update növbədə']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>Re-render</Term> React-in UI-ın təzə təsvirini almaq üçün component funksiyanı yenidən çağırmasıdır. DOM-a
          toxunmaqla müqayisədə ucuzdur və düz üç səbəbdən baş verir:
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="Öz state-i dəyişdi">
            bu component-də köhnə dəyərə <Code>Object.is</Code> ilə bərabər olmayan dəyərlə <Code>setState</Code> çağırıldı.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Parent-i render oldu">
            default olaraq component render olanda qaytardığı bütün component-lər də render olur, props-ları dəyişib-dəyişməməsindən
            asılı olmayaraq.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Oxuduğu context dəyişdi">
            ən yaxın provider yeni <Code>value</Code> aldı.
          </KeyItem>
        </KeyList>
        <p>
          "Props-ları dəyişdi" bu siyahıda yoxdur. Props yalnız parent render olduğu üçün dəyişir, parent-in render olması
          isə artıq kifayətdir.
        </p>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'setState həmin component-in render-ini planlaşdırır. Render oradan başlayır və aşağı axır, heç vaxt yuxarı yox.',
            'Render olan component qaytardığı bütün child-ları render edir, child memo ilə bükülməyibsə və ya props-ları fərqlidirsə.',
            'memo hər prop-u Object.is ilə müqayisə edir. Eyni primitive-lər və eyni obyekt reference-ları keçir, yeni obyektlər keçmir.',
            'Render commit deyil. React DOM-a yalnız yeni nəticənin köhnədən fərqləndiyi yerlərdə yazır.',
            'State-ə onsuz da olan dəyəri vermək React-ə child-ları render etmədən dayanmağa imkan verir.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Yeni obyekt və funksiyalar memo-nu sındırır">
            <Code>{'style={{ color: \'red\' }}'}</Code> və <Code>{'onClick={() => …}'}</Code> hər render-də yeni dəyər
            yaradır, ona görə memo ilə bükülmüş child hər dəfə dəyişmiş prop görür. Onları <Code>useMemo</Code> /{' '}
            <Code>useCallback</Code> ilə sabit saxla və ya bunu React Compiler-ə burax.
          </Trap>
          <Trap title="Ötürülən children wrapper ilə birlikdə render olmur">
            <Code>children</Code> kimi ötürülən element-ləri yuxarıdakı parent yaradıb. Wrapper-in öz state-i dəyişəndə o
            render olur, amma children element-i eyni obyektdir, ona görə React onu keçir. State-i kiçik wrapper-ə aşağı
            köçürmək çox vaxt memo-dan yaxşıdır.
          </Trap>
          <Trap title="Hər şeyi memo etmək pulsuz deyil">
            memo hər parent render-ində props-ları müqayisə edir, useMemo isə dəyərləri saxlayır. Əvvəlcə React DevTools
            Profiler ilə yavaş component-i tap, sonra məhz onu düzəlt.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="Props kimi children: klikdə nə render olur?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Klik Layout-un state-ini yeniləyir, ona görə Layout render olur. Onun children prop-u App-in əvvəlcədən yaratdığı <Heavy /> element-idir: keçən dəfəki ilə eyni obyekt, ona görə React Heavy-ni keçir. App update-dən yuxarıdadır və yenidən işləmir."
          />
          <Quiz
            question="Inline obyektlə memo: Chart neçə dəfə render olur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="App-in hər render-i yeni { color: 'red' } obyekti yaradır. Object.is hər dəfə fərqli reference görür, ona görə memo heç vaxt uyğun gəlmir: Chart mount zamanı və hər iki klikdə render olur."
          />
          <Quiz
            question="Eyni dəyəri vermək: nə log olunur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="setN(0) n-in onsuz da olan dəyərini ötürür. React Object.is ilə müqayisə edir, dəyişiklik görmür və render etmədən dayanır. Bəzi hallarda React dayanmazdan əvvəl component-i bir dəfə də çağırır, amma child-ları heç vaxt render etmir və DOM-a toxunmur."
          />
        </div>
      </Section>
    </Article>
  )
}
