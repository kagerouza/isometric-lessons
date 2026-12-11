import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "State updates and batching". Technical terms (state, update, queue,
 * batching, snapshot, handler, render, commit, hook, slot, fiber, updater…) stay in English,
 * as do code and scene labels.
 */

export const steps: StepCopy = [
  {
    title: 'root.render(<App />)',
    caption: 'App-də iki useState hook-u var. Hər biri App-in fiber-ində bir slot alır, hər slot-un da öz update queue-su var.',
  },
  {
    title: 'İlk render: a = 0, b = 0',
    caption: 'Mount zamanı hər iki slot 0-dan başlayır, hər iki queue boşdur. App oxuduğu dəyərləri log edir.',
  },
  {
    title: 'Commit',
    caption: 'React button-u DOM-a yazır. Bu render-də yaranan handle funksiyası button-un çağıracağı funksiyadır.',
  },
  {
    title: 'Klik: setA(a + 1)',
    caption: 'handle onu yaradan render-in a və b-si ilə işləyir: 0 və 0. a + 1 = 1, ona görə “1-ə qoy” a-nın queue-suna düşür. Hələ heç nə render olmur.',
  },
  {
    title: 'Yenə setA(a + 1)',
    caption: 'Bu handler-in içində a hələ də 0-dır; setA çağırmaq dəyişəni dəyişmir. Ona görə “1-ə qoy” ikinci dəfə queue-ya düşür.',
  },
  {
    title: 'Və üçüncü dəfə',
    caption: 'Üç çağırış, üç eyni update: üç dəfə “1-ə qoy”.',
  },
  {
    title: 'setB(n => n + 1)',
    caption: 'Funksiya ötürəndə queue-ya dəyər yox, funksiyanın özü düşür. React onu sonra, queue-nun həmin nöqtəsində b nə olacaqsa, onunla çağıracaq.',
  },
  {
    title: 'Daha iki updater',
    caption: 'b-nin queue-sunda indi üç updater funksiyası var. Hər queue bir hook slot-una aiddir; a və b heç vaxt qarışmır.',
  },
  {
    title: 'Handler hələ də 0 0 görür',
    caption: 'Altı update queue-dadır, amma a və b dəyişməyib. Onlar bu handler-i yaradan render-in sabitləridir: snapshot.',
  },
  {
    title: 'Handler bitir: bir render',
    caption: 'React bütün event handler-in bitməsini gözlədi. Batching budur: altı setState çağırışı, App-in bir planlaşdırılmış render-i.',
  },
  {
    title: 'a üçün useState(0) queue-nu boşaldır',
    caption: 'App render olur. Birinci useState a-nın queue-sunu ardıcıllıqla emal edir: 1-ə qoy, 1-ə qoy, 1-ə qoy. Nəticə 3 yox, 1-dir.',
  },
  {
    title: 'b üçün useState(0) updater-ləri zəncirləyir',
    caption: 'Hər updater əvvəlkinin nəticəsini alır: 0 → 1 → 2 → 3. Funksional update-lər üst-üstə yığılır; adi dəyərlər isə bir-birini əvəz edir.',
  },
  {
    title: 'render 1 3',
    caption: 'Queue-lar yenə boşdur və bu render yeni snapshot-u görür: a = 1, b = 3. O, həm də 1 və 3 görəcək yeni handle yaradır.',
  },
  {
    title: 'Commit: bir DOM yazısı',
    caption: 'Bir render, bir commit deməkdir: button-un mətni bir update-də “0 0”-dan “1 3”-ə keçir. Səhifə heç vaxt aralıq dəyər göstərmədi.',
  },
]

export const legend = ['indi işləyir', 'render olub', 'update queue-da', 'update tətbiq olunub']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Code>setX</Code> <Code>x</Code>-i dəyişmir. O, component-in fiber-indəki həmin <Code>useState</Code> slot-una
          aid queue-ya bir <Term>update</Term> əlavə edir və React-dən render istəyir. Əlindəki <Code>x</Code> dəyişəni
          handler-ini yaradan render-in sabitidir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="Queue">
            hər setter çağırışı bir qeyd əlavə edir: ya dəyər (<Code>setX(5)</Code>), ya da updater funksiyası (
            <Code>{'setX(x => x + 1)'}</Code>).
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Batching">
            React bütün event handler-in bitməsinə imkan verir, sonra onun queue-ya qoyduğu bütün update-lər üçün bir dəfə
            render edir: bütün component-lər və bütün hook-lar üzrə.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Emal">
            həmin render zamanı hər <Code>useState</Code> öz queue-sunu ardıcıllıqla gəzir. Dəyər cari nəticəni əvəz edir;
            updater isə onu qəbul edir.
          </KeyItem>
        </KeyList>
        <p>
          Ona görə <Code>setA(a + 1)</Code> üç dəfə 1 verir: o, üç dəfə "1-ə qoy" queue-ya qoyur. Üç updater isə 3 verir,
          çünki hər biri əvvəlkinin nəticəsini görür.
        </p>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Setter çağırmaq işləyən koddakı state dəyişənini heç vaxt dəyişmir. Yeni dəyər növbəti render-də görünür.',
            'Bir event zamanı queue-ya qoyulan update-lər bir render və bir commit-də batch olunur. React 18-dən bəri bu timeout, promise və native listener-lərdə də belədir.',
            'Queue çağırış ardıcıllığı ilə emal olunur. setX(value) əvəz edir; setX(fn) indiyə qədərki nəticədən hesablayır.',
            'Növbəti state əvvəlkindən asılıdırsa və onu bir neçə dəfə və ya köhnə dəyər saxlaya biləcək koddan qoyursansa, updater istifadə et.',
            'Son dəyər cari dəyərə Object.is ilə bərabərdirsə, React child-ları render etməyə bilər.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="State-i qoyandan dərhal sonra oxumaq">
            <Code>setCount(count + 1); send(count)</Code> köhnə count-u göndərir. Növbəti dəyəri local dəyişənə hesabla və
            hər ikisi üçün onu istifadə et, ya da davamını yeni state-i görən render-də və ya effect-də et.
          </Trap>
          <Trap title="Timer və promise-lər köhnə snapshot-u saxlayır">
            Render-də yaranan <Code>setTimeout</Code> və ya <Code>.then</Code> callback-i həmişəlik o render-in state-ini
            oxuyur, sonrakı render-lərdən sonra belə. Yazmaq üçün updater funksiyası, ən son dəyər üçün ref istifadə et.
          </Trap>
          <Trap title="flushSync default deyil, çıxış yoludur">
            <Code>flushSync(() =&gt; setX(1))</Code> sinxron render məcbur edir ki, DOM növbəti sətirdə artıq yenilənmiş
            olsun (scroll və ya ölçmə üçün). O, batching-dən imtina edir, ona görə yalnız DOM-u dərhal oxumalı olduğun yerdə
            istifadə et.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="Bir dəyər, sonra iki updater: ikinci render nədir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Queue-da bunlar var: 5-ə qoy, x => x + 1, x => x * 2. React onu ardıcıllıqla gəzir: 5, sonra 6, sonra 12. Üçü də batch olunub, ona görə düz bir əlavə render var."
          />
          <Quiz
            question="Timeout-un içində: bir render, yoxsa iki?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="React 18-dən bəri batching yalnız React event handler-lərində yox, hər yerdə avtomatikdir. Hər iki setter timer callback-inin içində işləyir, callback bitir (əvvəlcə log yazır), sonra App a = 1 və b = 1 ilə bir dəfə render olur."
          />
          <Quiz
            question="Handler indi və sonra nə görür?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="n onClick-i yaradan render-in sabitidir, ona görə setN-dən dərhal sonra 0-dır və 100 ms sonra timer işləyəndə də 0-dır, halbuki App artıq n = 1 ilə render olub. Timer köhnə snapshot-u closure ilə tutub."
          />
        </div>
      </Section>
    </Article>
  )
}
