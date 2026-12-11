import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Refs: a box outside the render". Technical terms (ref, render, state, commit,
 * effect, DOM, node, fiber, hook…) stay in English, as do code and scene labels.
 */

export const steps: StepCopy = [
  {
    title: 'root.render(<App />)',
    caption: 'İki növ yaddaş yaranmaq üzrədir: React-in izlədiyi state və izləmədiyi ref-lər.',
  },
  {
    title: 'Render #1: useState',
    caption: 'App işləyir. useState 0 saxlayan slot yaradır. Onu sonra setShown ilə dəyişmək React-dən yeni render istəyəcək.',
  },
  {
    title: 'useRef iki qutu yaradır',
    caption: 'Hər useRef adi obyekt qaytarır, { current: … }, bir dəfə yaradılır və fiber-də saxlanılır. clicks 0-dan, input null-dan başlayır.',
  },
  {
    title: 'Render-də input.current null-dır',
    caption:
      'Aşağıdakı JSX ref={input} deyir, amma render yalnız UI-ı təsvir edir. Hələ <input> node-u yoxdur, ona görə burada input.current null qaytarır.',
  },
  {
    title: 'Commit DOM ref-ini doldurur',
    caption: 'React DOM node-larını yaradır, sonra input.current-ə əsl <input>-u yazır. Ref-lər commit zamanı, heç bir effect işləməzdən əvvəl bağlanır.',
  },
  {
    title: 'Effect node-dan istifadə edir',
    caption: 'Effect-lər işləyəndə qutuda artıq node var: log INPUT yazır və focus() işləyir. DOM ref-lərini təhlükəsiz oxumaq üçün yer effect-lər və event handler-lərdir.',
  },
  {
    title: 'count klik: qutuya yaz',
    caption: 'clicks.current 1 olur. Bu, React-in izləmədiyi obyektə adi property yazısıdır. Heç bir render planlaşdırılmır.',
  },
  {
    title: 'Yenə: 2, hələ bir render',
    caption: 'Qutuda indi 2 var, amma App yalnız bir dəfə render olub və səhifə hələ 0 göstərir. Ref ekran yeniləməsi olmayan yaddaşdır.',
  },
  {
    title: 'show klik: state-ə köçür',
    caption: 'show clicks.current-i (2) oxuyur və setShown(2) çağırır. Bu, state dəyişikliyidir, ona görə React update-i növbəyə qoyur və render planlaşdırır.',
  },
  {
    title: 'Render #2 eyni qutuları alır',
    caption:
      'useRef artıq arqumentinə baxmır və eyni obyektləri qaytarır. clicks hələ 2 saxlayır, input.current isə artıq son commit-dəki node-u göstərir.',
  },
  {
    title: 'Commit: <p> 2 göstərir',
    caption: 'Yalnız paraqrafın mətni dəyişir. Effect-in array-i []-dir, ona görə susur, ref qutularına isə render heç toxunmadı.',
  },
]

export const legend = ['işləyir / istifadədə', 'render olub / state', 'eyni qutu təkrar', 'update növbədə']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Code>useRef(initial)</Code> sənə <Term>qutu</Term> verir: React-in ilk render-də yaratdığı, fiber-də saxladığı və
          sonrakı hər render-də dəyişmədən qaytardığı adi <Code>{'{ current: initial }'}</Code> obyekti. React onun içinə heç
          vaxt baxmır.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="State">
            dəyər React-indir. Onu dəyişmək render planlaşdırır və hər render öz snapshot-unu görür.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Ref">
            dəyər sənindir. <Code>ref.current</Code>-ə yazmaq adi property mənimsətməsidir: heç nə render olmur və hər
            render, hər closure eyni, sonuncu məzmunu görür.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="DOM ref-i">
            qutunu <Code>ref={'{box}'}</Code> kimi ötür, React onu commit zamanı əsl node ilə doldurur, node silinəndə isə
            yenidən <Code>null</Code> edir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'useRef hər render-də eyni obyekti qaytarır. Arqumenti yalnız ilk dəfə istifadə olunur.',
            'ref.current-i dəyişmək heç vaxt render yaratmır. Dəyər ekranda görünməlidirsə, onun yeri state-dir.',
            'DOM ref-ləri ilk render zamanı null-dır. React onları commit-də, layout effect-lər işləməzdən əvvəl təyin edir.',
            'Ref-ləri render zamanı yox, event handler-lərdə və effect-lərdə oxu və yaz. Render təmiz olmalıdır; orada oxunan ref köhnə, DOM ref-i isə boş ola bilər.',
            'Element unmount olanda React onun ref-ini yenidən null edir.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Ekranın yenilənəcəyini gözləmək">
            <Code>{'<p>{ref.current}</p>'}</Code> qutunun son render-dəki dəyərini göstərir. Ekranda yalnız başqa bir şey
            render olanda dəyişir, birinci quiz-dəki kimi.
          </Trap>
          <Trap title="Render zamanı ref oxumaq (bu dərs bunu qəsdən edir)">
            Nümunə <Code>input.current</Code>-i render-də log edir ki, orada <Code>null</Code> olduğunu göstərsin. Real kodda
            React-in lint qaydaları və React Compiler render zamanı <Code>ref.current</Code>-i oxumağı və ya yazmağı bug sayır.
            Yeganə qəbul olunan hal lazy initialisation-dır: <Code>if (ref.current === null)</Code>.
          </Trap>
          <Trap title="Öz component-ində ref (React 19)">
            React 19-da function component <Code>ref</Code>-i adi prop kimi alır, ona görə{' '}
            <Code>{'function Field({ ref }) { return <input ref={ref} /> }'}</Code> <Code>forwardRef</Code> olmadan işləyir.
            Ref callback-ləri də cleanup funksiyası qaytara bilər.
          </Trap>
          <Trap title="Lokal dəyişən ref deyil">
            Component-in içindəki <Code>let x = 0</Code> hər render-də təzədən yaranır, ona görə ona yazılanlar itir. Modul
            səviyyəsindəki dəyişənlər qalır, amma component-in bütün instance-ları arasında paylaşılır.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="Ref-i dəyiş, sonra render et: nə log olunur?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Üç ref yazısı heç bir render yaratmır, ona görə onlar üçün heç nə log olunmur. refresh klik state-i dəyişir, App render olur və qutunu oxuyur, orada artıq 3 var."
          />
          <Quiz
            question="Yox olan node-dakı ref: effect nə görür?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="İlk commit-dən sonra React <p>-ni box.current-ə qoyub. toggle <p>-ni silir və React həmin commit zamanı, effect işləməzdən əvvəl ref-i null edir."
          />
          <Quiz
            question="Ref və lokal dəyişən: nə log olunur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Ref hər render-də eyni obyektdir, ona görə handler-in artırmaları toplanır. plain hər render-də yeni dəyişəndir; handler köhnə render-in nüsxəsini artırır və onu bir daha heç kim oxumur."
          />
        </div>
      </Section>
    </Article>
  )
}
