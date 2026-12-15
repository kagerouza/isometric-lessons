import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Fetch races in effects". Technical terms (effect, cleanup, render, closure, promise,
 * request, AbortController, race condition…) stay in English, as do code and scene labels.
 */

export const steps: StepCopy = [
  {
    title: 'Racy q = "r" ilə mount olur',
    caption: 'İstifadəçi "r" yazıb. Racy hits = "-" ilə render olur və bunu log edir. Hələ heç nə fetch olunmayıb.',
  },
  {
    title: 'Effect: "r" fetch olunur',
    caption:
      'Commit-dən sonra effect işləyir və "r" üçün request başladır. Onun .then-i cavab nə vaxt gəlsə setHits-i çağıracaq. Saxta server bu cavabı 300 ms-ə verir.',
  },
  {
    title: 'Yazı: q "re" olur',
    caption: '10 ms sonra istifadəçi "e" yazır. Racy yeni query ilə yenidən render olur. "r" request-i hələ yoldadır.',
  },
  {
    title: 'Effect: "re" fetch olunur',
    caption:
      'q dəyişdi, ona görə effect yenidən işləyir və ikinci request başladır. Cleanup yoxdur, deməli birinci request hələ də setHits-ə bağlıdır. İndi iki cavab yarışır.',
  },
  {
    title: '110 ms: əvvəl "re" cavab verir',
    caption: 'Yeni request həm də daha sürətlidir. setHits("hits:re") Racy-ni render edir və ekran istifadəçinin yazdığına uyğun gəlir.',
  },
  {
    title: '300 ms: köhnə cavab sonuncu gəlir',
    caption:
      'İndi yavaş "r" cavabı gəlir və setHits("hits:r") çağırır. React onun köhnə olduğunu bilmir və render edir. Input-da "re" yazılıb, nəticələr isə "r" üçündür və elə də qalır.',
  },
  {
    title: 'Safe: eyni yazı, amma cleanup ilə',
    caption:
      'Eyni hekayə, yeni component. Safe "r" ilə mount olur və effect-i 300 ms-lik request-i başladır. Bu dəfə effect-in öz lokal bayrağı var: ignore = false.',
  },
  {
    title: 'q = "re": əvvəl cleanup, sonra fetch',
    caption:
      '"re" üçün effect-i işlətməzdən əvvəl React "r" effect-inin cleanup-ını çağırır: o closure öz ignore-unu true edir. Sonra yeni effect təzə bayraqla "re"-ni başladır.',
  },
  {
    title: '110 ms: "re" gəlir',
    caption: '"re" effect-i heç vaxt cleanup olunmayıb, ona görə onun ignore-u hələ false-dur və setHits işləyir.',
  },
  {
    title: '300 ms: köhnə cavab atılır',
    caption:
      '"r" cavabı yenə gəlir, amma onun closure-u ignore = true görür və cavabı atır. Nə setHits, nə render: ekranda "re"-nin cavabı qalır.',
  },
]

export const legend = [
  'render / effect işləyir',
  'yolda olan request',
  'cari query-nin cavabı',
  'köhnə query-nin cavabı',
  'nəzərə alınmayıb və ya atılıb',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Fetch edən effect dependency-ləri hər dəyişəndə yeni request başladır və heç nə cavabların request-lərin
          göndərildiyi ardıcıllıqla qayıdacağına zəmanət vermir. Hər <Code>.then</Code> onu başladan render üzərində{' '}
          <Term>closure</Term> saxlayır və cavabı nə vaxt gəlsə <Code>setState</Code> çağırır. Qalib son göndərilən request
          deyil, son gələn cavab olur: bu, <Term>race condition</Term>-dır.
        </p>
        <p>
          Nümunədə yarış hər dəfə eyni cür baş verir: onun <Code>search</Code>-ü saxta fetch-dir, <Code>"r"</Code>-ə 300 ms-ə,{' '}
          <Code>"re"</Code>-yə 100 ms-ə cavab verən bir <Code>setTimeout</Code>. Real şəbəkə eyni şeyi təsadüfi edir, ona
          görə bu bug test zamanı çox vaxt gözdən qaçır.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Hər effect işləməsinə bir request">
            q "r"-dən "re"-yə keçir, effect iki dəfə işləyir və eyni anda iki request yolda olur.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Köhnəlmiş cavab">
            köhnə query-nin request-i yenisindən sonra gəlir və onun üstünə yazır. Input-da "re" yazılıb, list isə "r"
            üçündür.
          </KeyItem>
          <KeyItem swatch="bg-neutral" name="Cleanup-ın işi">
            React effect-i yenidən işlətməzdən əvvəl əvvəlki işləmənin cleanup-ını çağırır. "Bu cavab artıq mənə lazım
            deyil" demək üçün an budur.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="İki həll">
        <p>
          <strong>ignore bayrağı.</strong> Effect-in içində <Code>let ignore = false</Code> yaz, cleanup-da onu{' '}
          <Code>true</Code> et və <Code>setState</Code>-dən əvvəl yoxla. Hər effect işləməsinin öz bayrağı var, ona görə
          yalnız sonuncu işləmənin cavabı keçir. Ləğv edə bilmədiyin promise-lərlə də işləyir.
        </p>
        <p>
          <strong>AbortController.</strong> Effect-də birini yarat, <Code>ctrl.signal</Code>-ı{' '}
          <Code>fetch(url, {'{ signal }'})</Code>-ə ötür və cleanup-da <Code>ctrl.abort()</Code> çağır. Brauzer request-i
          ləğv edir və promise <Code>AbortError</Code> ilə reject olur, yəni köhnə cavab ümumiyyətlə gəlmir. Bu reject-i
          tut: o gözlənilən haldır, xəta deyil. Birinci quiz məhz bu variantı işlədir.
        </p>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Async iş başladıb nəticəsini state-ə yazan effect-ə o işi ləğv edən və ya nəzərə almayan cleanup lazımdır.',
            'N-ci işləmənin cleanup-ı N + 1-ci başlamazdan əvvəl çağırılır, ona görə N-dəki bayraq cavabı gələndə artıq true olur.',
            'Bayrağı effect-in içində saxla. Məqsəd hər işləməyə bir bayraqdır; ortaq ref və ya mounted yoxlaması işləmələri bir-birindən ayıra bilmir.',
            'AbortController ilə reject-i idarə et: AbortError-a məhəl qoyma, yalnız real xətaları bildir.',
            'Data kitabxanaları (TanStack Query, SWR, framework loader) request-ləri input-a görə açarlayır və bunu sənin yerinə edir.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="isMounted yoxlaması həll deyil">
            Unmount-da false olan ref unmount-dan sonra state yazmağın qarşısını alır, amma component ekranda qaldıqca hər
            köhnə cavab yenə keçir. Üçüncü quiz köhnəlmiş cavabın yenə də qalib gəldiyini göstərir.
          </Trap>
          <Trap title="Sürətli şəbəkə bug-ı gizlədir">
            Localhost-da bütün cavablar təxminən eyni vaxtda gəlir, ona görə sıra pozulmur. Yarışı görmək üçün DevTools-da
            şəbəkəni yavaşlat və ya bu dərsdəki kimi sabit saxta gecikmələr işlət.
          </Trap>
          <Trap title="Debounce da həll deyil">
            Son düymədən 300 ms gözləmək daha az request göndərir, amma iki request yenə üst-üstə düşə bilər. Debounce
            request-lərə qənaət üçündür; düzgünlük üçün ignore və ya abort lazımdır.
          </Trap>
          <Trap title="StrictMode cleanup-ı görünən edir">
            Development-də <Code>{'<StrictMode>'}</Code> altında React mount zamanı hər effect-i, onun cleanup-ını və
            effect-i yenidən işlədir. Cleanup düzgündürsə, birinci request nəzərə alınmır və ya abort olunur, sən bir nəticə
            görürsən. Cleanup-ların nə vaxt işlədiyini{' '}
            <LessonLink course="react" slug="effect-timing">
              Effect-lərin vaxtı
            </LessonLink>{' '}
            dərsində gör.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="Cleanup-da AbortController: nə log olunur?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="q 'ab' olanda əvvəl yenə 'shows -' render olur, sonra React 'a' effect-inin cleanup-ını çağırır və o, signal-ı abort edir. Saxta fetch timer-i silir və reject olur, ona görə 'aborted a' log olunur və 300 ms-lik cavab heç gəlmir. 'ab' 110 ms-də resolve olur və yeganə nəticədir."
          />
          <Quiz
            question="Üç query, üç fərqli gecikmə: nə log olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Üç render '-' göstərir. Nəsə cavab verənə qədər 'a' və 'ab' effect-ləri artıq cleanup olunub. 'ab' birinci gəlir (110 ms) və atılır, 'abc' 220 ms-də bayrağı hələ false ikən gəlir və göstərilir, 'a' isə 300 ms-də sonuncu gəlir və atılır."
          />
          <Quiz
            question="Komanda yoldaşın setHits-i mounted ref ilə qoruyur. Bunu təsdiqləyərdinmi?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Yox. mounted.current bütün effect işləmələri üçün ortaq bir dəyərdir və component ekranda olduqca true qalır. Hər iki cavab yoxlamadan keçir, ona görə yavaş 'a' cavabı sonuncu gəlib 'ab'-nin üstünə yazır. Effect-in içində elan olunub cleanup-da dəyişən bayraq və ya AbortController işlət."
          />
        </div>
      </Section>
    </Article>
  )
}
