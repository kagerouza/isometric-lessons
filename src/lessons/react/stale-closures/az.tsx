import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Stale closures and dependency arrays". Technical terms (render, closure,
 * snapshot, state, effect, interval, dependency array, ref, fiber…) stay in English, as do code and
 * scene labels.
 */

export const steps: StepCopy = [
  {
    title: 'root.render(<App />)',
    caption: 'Hər render App-in ayrıca çağırışıdır. Bax gör hər çağırış öz count-unu necə saxlayır, hər closure da gəldiyi çağırışı.',
  },
  {
    title: 'Render #1: count 0-dır',
    caption:
      'React state-i fiber-də saxlayır və bu çağırışa cari dəyəri verir. Render #1-in içində count sabit 0-dır. Heç nə onu dəyişə bilməz.',
  },
  {
    title: '[] effect-i interval başladır',
    caption: 'Commit-dən sonra effect işləyir. setInterval-a verilən arrow function render #1-in scope-u üzərində closure-dur, ona görə count = 0 görür.',
  },
  {
    title: '[count] effect-i də başladır',
    caption: 'Eyni kod, render #1 üzərində eyni closure. Hələlik yeganə fərq dependency array-dir.',
  },
  {
    title: 'Klik: setCount(0 + 1)',
    caption: 'Button-un handler-i də render #1-ə aiddir, ona görə count + 1 = 0 + 1. React fiber-də 1-i növbəyə qoyur. Render #1-in count-u 0 qalır.',
  },
  {
    title: 'Render #2: count 1-dir',
    caption: 'Yeni çağırış, yeni scope, yeni count. Render #1 yenilənmir; sadəcə artıq sonuncu deyil.',
  },
  {
    title: '[] effect-i keçilir',
    caption: 'Array-i hələ də []-dir, ona görə React onu yenidən işlətmir. Render #1-in interval-ı işləməyə davam edir və hələ count = 0-ı göstərir.',
  },
  {
    title: '[count] effect-i yenidən abunə olur',
    caption: '[0] [1] oldu. React köhnə cleanup-ı işlədir və o, render #1-in interval-ını silir, sonra render #2-nin effect-i count = 1 üzərində təzəsini başladır.',
  },
  {
    title: 'Klik: setCount(1 + 1)',
    caption: 'Bu klik render #2-nin qoşduğu handler-ə düşür, ona görə 1 oxuyur və 2-ni növbəyə qoyur. Event handler-lər hər render-də təzə olur, ona görə nadir hallarda köhnəlir.',
  },
  {
    title: 'Render #3: count 2-dir',
    caption: 'İndi üç render var: 0, 1 və 2 ilə. Fiber-ə yalnız render #3 uyğundur.',
  },
  {
    title: 'Render #3-dən sonra effect-lər',
    caption: '[] yenə keçilir. [count] render #2-nin interval-ını təmizləyir və render #3 üzərində yenisini başladır. Artıq render #2-yə heç nə işarə etmir.',
  },
  {
    title: 'Bir saniyə: [] tick-i',
    caption: 'Birinci interval işə düşür. Onun callback-i count-u render #1-dən, yeganə scope-undan oxuyur: 0. Ekranda isə 2 var. Bu, köhnəlmiş closure-dur.',
  },
  {
    title: '[count] tick-i',
    caption:
      'Bu interval-ı sonuncu render yaradıb, ona görə 2 oxuyur. count-u array-ə yazmaq birinci həlldir. İkinci: setCount(c => c + 1)-ə count lazım deyil. Üçüncü: ref oxu.',
  },
]

export const legend = ['render olur / istifadədə', 'sonuncu / yeni', 'saxlanılıb: effect keçilib', 'update növbədə']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Render component-inin bir çağırışıdır. İstənilən funksiya çağırışı kimi onun öz scope-u var və həmin scope-dakı{' '}
          <Code>count</Code> sabitdir: React əsl state-i fiber-də saxlayır və hər çağırışa <Term>snapshot</Term> verir. Bu
          çağırış zamanı yaranan hər funksiya, istər effect, istər event handler, istər timer callback-i olsun, həmin bir
          snapshot üzərində <Term>closure</Term>-dur.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Sonuncu render">
            onun closure-ları cari dəyərləri görür. Event handler-lər hər render-də yenidən yaranır, ona görə demək olar həmişə
            buraya aiddir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Saxlanılan effect">
            dependency array dəyişməyəndə React köhnə effect-i və onun başlatdığı hər şeyi saxlayır. O effect-in yaratdığı
            hər şey hələ gəldiyi render-i oxuyur.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Köhnəlmiş closure">
            öz render-indən çox yaşayan və sonra state və ya props oxuyan callback. Bu səhv JavaScript deyil; köhnə
            snapshot-u yazıldığı kimi oxuyur.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Bir render-in içində props və state heç vaxt dəyişmir. setCount yeni render planlaşdırır; cari count-a toxunmur.',
            'Effect onu işlədən commit-in render-inin dəyərlərini görür. Keçilsə, əvvəlki işləmə və onun closure-ları yerində qalır.',
            'Birinci həll: effect-in oxuduğu hər dəyəri dependency array-ə yaz. Onda o yenidən işləyir, cleanup edir və təzə dəyərlərlə yenidən yaranır.',
            'İkinci həll: növbəti state-i hesablamaq üçün yalnız əvvəlki lazımdırsa, setCount(c => c + 1) yaz. React sonuncu dəyəri ötürür, closure-a heç nə lazım olmur.',
            'Üçüncü həll: yenidən başlamadan sonuncu dəyəri oxumalı olan uzunömürlü callback üçün dəyəri hər commit-dən sonra yenilənən ref-də saxla və ref.current oxu.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="“Bir dəfə işləsin” deyə dəyəri array-dən çıxarmaq">
            <Code>[]</Code> effect-in dəyişən heç nə oxumadığına söz verməkdir. Əgər o <Code>count</Code> oxuyursa, bu söz
            yalandır. <Code>react-hooks/exhaustive-deps</Code> lint qaydası məhz bunu tutur.
          </Trap>
          <Trap title="Köhnə render-in başlatdığı async iş">
            Handler-in içindəki <Code>setTimeout</Code>, fetch <Code>.then</Code> və ya <Code>await</Code> onu başladan
            render-də davam edir. Orada state-i log etsən köhnə dəyəri görəcəksən, ikinci quiz-dəki kimi.
          </Trap>
          <Trap title="Çox tez-tez yenidən abunə olmaq">
            Dəyəri array-ə əlavə etmək düzgündür, amma hər dəyişiklikdə interval-ı yenidən başladır və vaxtlamasını sıfırlayır.
            Bu vacibdirsə, functional update və ya ref seç.
          </Trap>
          <Trap title="useEffectEvent (React 19.2+)">
            React 19.2 məhz bunun üçün <Code>useEffectEvent</Code> əlavə etdi: effect-in çağıra bildiyi, dependency olmadan
            həmişə sonuncu props və state-i görən funksiya. Bu, ref həllinin daxili versiyasıdır.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="Klassik sayğac: üç saniyədən sonra ekranda nə var?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Interval render #1-ə aiddir, orada count 0-dır. Hər tick setCount(0 + 1) çağırır. Birinci tick state-i 1 edir; sonrakılar yenə 1 yazır və bu heç nəyi dəyişmir. setCount(c => c + 1) yuxarı sayardı."
          />
          <Quiz
            question="Handler-dən başladılan timeout: hansı count-u log edir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="report count-un 0 olduğu render-in handler-i idi. Timeout-un callback-i həmin render üzərində closure-dur, ona görə sonrakı üç render onun oxuduğunu dəyişə bilməz, button 3 göstərsə də."
          />
          <Quiz
            question="Ref həlli: interval nə log edir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Interval-ın içindəki count render #1-in 0-ıdır. latest hər render-də eyni ref obyektidir və array-siz effect hər commit-dən sonra ona ən yeni count-u yazır, ona görə latest.current 2-dir."
          />
        </div>
      </Section>
    </Article>
  )
}
