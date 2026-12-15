import type { StepCopy } from '../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../components/Prose'
import { Quiz } from '../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for the promise combinators lesson. Technical terms (promise, resolve, reject, fulfil, callback,
 * AggregateError…), code and scene labels stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'all() üç pending promise ilə başlayır',
    caption:
      'all bir yeni promise qaytarır və hər input-a .then ilə qoşulur. out boş array-dir, left isə hələ settle olmamış input-ları sayır: 3. Hələ heç nə baş verməyib.',
  },
  {
    title: 't=10: birinci b settle olur',
    caption:
      'b ən sürətlisidir. Onun callback-i out.push yox, out[1] yazır: i index-i .then qoşulanda tutulub, ona görə kim birinci bitirsə də slot dəyişmir.',
  },
  {
    title: 't=20: c 2-ci slotu doldurur',
    caption: 'c 2-ci slota düşür. 0-cı slot hələ array-də boşluqdur, left 1-dir, ona görə all gözləməyə davam edir.',
  },
  {
    title: 't=30: sonuncu all-u resolve edir',
    caption:
      'a 0-cı slotu doldurur, left 0-a çatır və resolve(out) işləyir. Array input sırası ilədir, a b c, baxmayaraq ki, b c a sırası ilə settle oldular. Dolu olduğunu out.length yox, sayğac deyir.',
  },
  {
    title: 'Built-in ilə eynidir, boş olanda da',
    caption:
      'Promise.all eyni array-i çap edir (sadəcə slot-ları log etmir). Input olmayanda left-i azaldacaq callback heç vaxt işləməyəcək, ona görə all() [] ilə dərhal resolve olmalıdır; built-in da belə edir.',
  },
  {
    title: 'İlk rejection qalib gəlir',
    caption:
      'a 0-cı slotu doldurur, sonra x 20-də reject olur və reject-i çağırır: nəticə dərhal x ilə rejected olur. y hələ işləyir və 30-da reject olur, amma promise yalnız bir dəfə settle olur, ona görə o çağırış heç nə etmir.',
  },
  {
    title: 'allSettled heç vaxt reject olmur',
    caption:
      'settle hər input-u həmişə fulfil olan promise-ə çevirir: { status, value } və ya { status, reason } ilə. Bunların üzərində all hamısını gözləyir: üç slotun hamısı dolur, uğursuzlar da daxil.',
  },
  {
    title: 'race: kim birinci settle olsa',
    caption:
      'race hər input-a eyni resolve və reject-i qoşur. b 10 ms-də birinci settle olur və qalib gəlir. a və c sonra bitir; onlara qulaq asan yoxdur. Birinci gələn rejection olsaydı, o da eyni cür qalib gələrdi.',
  },
  {
    title: 'any: ilk uğur',
    caption:
      'any tərsinə çevrilmiş all-dur: ilk fulfil onu resolve edir, rejection-lar isə sadəcə sayılır. a 10 ms-də fulfil olur; x və y sonra reject olur və nəzərə alınmır.',
  },
  {
    title: 'any: bütün input-lar uğursuz oldu',
    caption:
      'Yalnız x və y olanda hər rejection errs-də öz slotunu doldurur. left 0-a çatanda any errors array-i input sırasını saxlayan AggregateError ilə reject olur; built-in da eyni formanı işlədir.',
  },
]

export const legend = ['indi settle olur', 'pending', 'fulfilled', 'rejected', 'qulaq asan yoxdur']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Hər combinator eyni kiçik maşındır: bir promise yarat, hər input-a <Code>.then</Code> qoş və o callback-lərdə
          xarici promise-i nə vaxt settle edəcəyinə qərar ver. Fərq yalnız fulfil və rejection-un nə etməsindədir.
          Buradakı input-lar sabit gecikməli timer-lərdir (10, 20, 30 ms), ona görə həmişə eyni sıra ilə settle olurlar.{' '}
          <Code>.then</Code>-in callback-ləri necə növbəyə qoyduğu{' '}
          <LessonLink course="js" slug="promises-internals">Promise-lər içəridən</LessonLink> dərsindədir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-micro" name="all">
            fulfil <Code>out[i]</Code>-yə yazır və sayğacı azaldır; sonuncu resolve edir. İstənilən rejection reject edir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="allSettled">
            heç vaxt reject olmasın deyə bükülmüş input-lar üzərində <Code>all</Code>. Həmişə fulfil olur, hər input üçün
            bir <Code>{'{ status, value | reason }'}</Code> ilə.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="race">
            hansı input birinci settle olsa, necə olursa olsun, nəticəni o settle edir.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="any">
            ilk fulfil resolve edir; rejection-lar toplanır və yalnız hamısı uğursuz olanda input sırası ilə onları
            saxlayan <Term>AggregateError</Term> ilə reject olur.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Dövrdəki index-i saxla və out[i]-yə yaz. push() nəticələri bitmə sırası ilə yığardı.',
            'Settle olan input-ları say. out.length heç nə demir: əvvəlcə out[2] yazmaq uzunluğu artıq 3 edir.',
            'Boş array-i özün idarə et: heç bir callback işləməyəcək, ona görə dərhal settle et (all [] ilə resolve, any reject olur).',
            'Hər input-u Promise.resolve(p) ilə bük ki, adi dəyərlər və thenable-lar da işləsin.',
            'Promise bir dəfə settle olur. Sonrakı resolve və ya reject çağırışları nəzərə alınmır, ona görə "birinci qalib gəlir" üçün flag lazım deyil.',
            'Heç biri heç nəyi ləğv etmir. Uduzanlar işləməyə davam edir; dayanmalıdırlarsa, AbortSignal ötür.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="forEach async callback-ləri gözləmir">
            <Code>items.forEach(async (x) =&gt; await save(x))</Code> bütün save-ləri başladır və dərhal{' '}
            <Code>undefined</Code> qaytarır; promise-lər atılır. Birlikdə işlətmək üçün{' '}
            <Code>await Promise.all(items.map(save))</Code>, bir-bir işlətmək üçün isə <Code>await</Code> ilə{' '}
            <Code>for…of</Code> işlət.
          </Trap>
          <Trap title="all tez uğursuz olur, iş isə dayanmır">
            <Code>all</Code> reject olanda digər input-lar hələ işləyir və onların yan təsirləri yenə baş verir. Hər
            nəticə lazımdırsa, <Code>allSettled</Code> işlət; dayanmalıdırlarsa, onları{' '}
            <LessonLink course="js" slug="abort-controller">AbortController</LessonLink> ilə ləğv et.
          </Trap>
          <Trap title="race([]) heç vaxt settle olmur">
            Input yoxdursa, yarışacaq heç nə yoxdur, promise əbədi pending qalır və onu gözləyən <Code>await</Code> ilişib
            qalır. <Code>race</Code> ilə qurulan timeout-un siyahısında ən azı timer olmalıdır.
          </Trap>
          <Trap title="Heç kimin tutmadığı rejection-lar">
            <Code>all</Code> reject olandan sonra başqa input-dan gələn ikinci rejection yenə tutulur (<Code>all</Code>-un
            qoşduğu <Code>.then</Code> ilə), ona görə xəbər verilmir. Promise-ləri yaradıb sonra bir-bir gözləyən kod
            birini tutulmamış qoya və Node-u çökdürə bilər.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="Adi dəyər, boş race və boş any: nə çap olunur?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Promise.any([]) dərhal AggregateError ilə reject olur, ona görə birinci o çap olunur. all input sırasını saxlayır və 'plain'-i Promise.resolve-dan keçirir. race([]) heç vaxt settle olmur, ona görə 'race done' çap olunmur."
          />
          <Quiz
            question="Bir job uğursuz olur. all reject olanda neçəsi işləyib, sonra isə neçəsi?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="all 20 ms-də, ikinci job uğursuz olanda reject olur: iki job işləyib. Üçüncü ləğv olunmur; hər halda 30 ms-də işləyir, ona görə 50 ms-də ran 3-dür."
          />
          <Quiz
            question="Bu saveAll-u təsdiqləyərdinmi? O, hər element saxlanandan sonra xəbər verməlidir."
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Yox. forEach async callback-lərin qaytardığı promise-lərə məhəl qoymur, ona görə saveAll heç bir save bitməmiş 'done' yazır və resolve olur. await Promise.all(items.map(save)) və ya await ilə for…of dövrü işlət."
          />
        </div>
      </Section>
    </Article>
  )
}
