import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Two copies of React". Technical terms (hook, singleton, shared, share scope, remote, host,
 * chunk, bundle, renderer, dispatcher, fallback…) and code stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Remote hook işlədir',
    caption:
      'Cart.jsx useState olan adi React komponentidir. O özünü render etmir: host onu öz React tree-sinin içində render edəcək.',
  },
  {
    title: 'Cart React-i içinə build edir',
    caption:
      "Cart-ın config-ində shared yoxdur, ona görə webpack react-ı hər hansı import kimi qəbul edir və onun tam nüsxəsini Cart chunk-ına bundle edir.",
  },
  {
    title: 'Host öz React-ini təklif edir',
    caption:
      'Host react-ı shared-də siyahıya alır. Onun nüsxəsi bundle-ın içində bağlı qalmır, remote-ların işlədə biləcəyi share scope-a düşür. singleton səhifədə məhz bir nüsxə istəyir.',
  },
  {
    title: 'Host cart-ı render edir',
    caption:
      'Host-dakı react-dom <Cart />-ı render edir. Render zamanı react-dom cari hook-ları özünün build olunduğu React-ə verir: host-un nüsxəsinə.',
  },
  {
    title: 'Hook səhv React-i oxuyur',
    caption:
      'Cart.jsx-dəki useState cart-ın öz React-ini çağırır, onu isə heç bir renderer qurmayıb, ona görə hook-ları null-dur. Bu TypeError React 19-un invalid hook call-u bildirmə formasıdır.',
  },
  {
    title: 'Cart da React-i paylaşır',
    caption:
      'Cart komandası config-inə eyni shared yazısını əlavə edir. Paylaşmaq iki tərəfin razılığıdır: remote istəmirsə, host-un React təklif etməsi kifayət deyil.',
  },
  {
    title: 'Yalnız cart redeploy olunur',
    caption:
      'Cart təkbaşına yenidən build olunur. Onun Cart chunk-ında artıq React yoxdur; runtime-da share scope-dan istəyir, öz nüsxəsini isə yalnız heç nə təklif etməyən səhifələr üçün fallback kimi saxlayır.',
  },
  {
    title: 'Bir React və hook işləyir',
    caption:
      'Reload-dan sonra səhifə React-i bir dəfə, host-dan fetch edir və hər iki app onu işlədir. Hook renderer-in state-ini tapır və cart 3 items göstərir.',
  },
]

export const legend = ['indi işdədir', 'sakit duran fayl və ya ayar', 'yükləndi, işlədi, bir dəfə paylaşıldı', 'app-lar arasında keçir, təkrarlanıb, xəta verdi', 'build olunub, yüklənməyib']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Hər build import etdiyini bundle edir. Federation-un <Code>shared</Code> seçimi olmadan React-i import edən host
          və remote hər biri tam nüsxə daşıyır və səhifə iki nüsxə işlədir. Əksər library-lər üçün bu yalnız byte-lara
          başa gəlir. React üçün isə hər şeyi sındırır: hook-lar renderer-in komponent render olunarkən <em>öz</em> React
          module-una qoyduğu state-i oxuyaraq işləyir. Başqa nüsxədə hook çağıran komponent orada heç nə tapmır.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="İki nüsxə">
            host-un react-dom-u host-un React-i ilə render edir; remote-un <Code>useState</Code>-i isə hook-ları heç
            qurulmamış remote nüsxəsini oxuyur. React 19{' '}
            <Code>Cannot read properties of null (reading 'useState')</Code> atır.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="shared">
            build-ə library-ni öz chunk-larının içində bağlamamağı, runtime-da <Term>share scope</Term>-da axtarmağı
            deyir; öz nüsxəsi isə fallback kimi qalır.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="singleton">
            app-lar fərqli versiyalar istəsə belə səhifədə məhz bir nüsxəyə icazə ver. React, react-dom, router və
            module səviyyəsində state saxlayan hər şeyə bu lazımdır.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="İki tərəf">
            host təklif edir, remote istəyir. Tərəflərdən biri library-ni <Code>shared</Code>-dən kənarda qoysa, o tərəf
            bundle-dakı nüsxəsini işlədir və səhifədə iki nüsxə olur.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Hook-lar üçün nüsxə niyə vacibdir">
        <p>
          <Code>useState</Code> state-i özü saxlamır. O, react-dom-un sənin komponentini çağırarkən import etdiyi React
          module-una qoyduğu dispatcher-ə ötürür (
          <LessonLink course="react" slug="hooks-list">
            hook-lar dərsi
          </LessonLink>{' '}
          onun saxladığı siyahını göstərir). Səhifədə bir React olanda hər komponent həmin dispatcher-i görür. İki olanda
          react-dom onu import etdiyi nüsxəyə qoyur, digər nüsxəni import etmiş komponent isə <Code>null</Code> görür.
          Context-də də eynidir: bir nüsxədəki provider digər nüsxədəki consumer-ə görünmür.
        </p>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'React və react-dom-u host-da və onları işlədən hər remote-da singleton kimi paylaş.',
            'Module səviyyəsində state saxlayan hər şeyi də singleton kimi paylaş: router-lər, state store-lar, styling runtime-ları.',
            'Adi utility library-ləri byte qənaəti üçün paylaşmaq olar, amma təkrarlansalar da işləyirlər.',
            'Hook null oxuyarkən xəta atırsa və ya context yalnız remote-un içində boş gəlirsə, əvvəlcə ikinci React-i axtar.',
            'Singleton versiyalarının sahibi host olsun; remote-lar dəqiq versiya sabitləməsin, aralıq qəbul etsin.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyər tələlər">
        <Traps>
          <Trap title="singleton paylaşmaq yox, versiyalar haqqındadır">
            Versiyalar eyni olanda adi paylaşma da bir nüsxə verir, quiz 1-də göründüyü kimi. <Code>singleton</Code>{' '}
            app-lar fərqli versiyalar istəyəndə önəmlidir: onsuz hər biri öz nüsxəsini ala bilər.{' '}
            <LessonLink course="mfe" slug="version-negotiation">
              Növbəti dərs
            </LessonLink>{' '}
            bir versiyanın necə seçildiyini göstərir.
          </Trap>
          <Trap title="Yalnız remote-un config-i kifayət deyil">
            React-i paylaşan remote öz səhifəsində təhlükəsizdir, amma paylaşmayan host öz renderer-inə başqa nüsxə
            verir. Quiz 3 dərsin birinci yarısındakı kimi sınır.
          </Trap>
          <Trap title="Fallback yenə build vaxtı və disk tutur">
            <Code>shared</Code> ilə hər app yenə də öz nüsxəsini fallback kimi build edir; sadəcə səhifədə artıq nüsxə
            varsa fetch olunmur. İstifadəçinin yüklədiyi byte-lar{' '}
            <LessonLink course="mfe" slug="performance-cost">
              qiymət dərsində
            </LessonLink>{' '}
            izah olunur.
          </Trap>
          <Trap title="Console nəyi göstərir">
            Nümunə real webpack 5, <Code>@module-federation/enhanced</Code> və React 19 ilə build olunur, :3000 (host) və
            :3001 (cart) üzərində verilir və headless Edge-də açılır. <Code>write()</Code> cart-ın config-ini əvəz edir,{' '}
            <Code>build('cart')</Code> onu redeploy edir; səhifədəki tutulmamış xətalar <Code>browser · error · </Code>{' '}
            kimi çap olunur.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Hər iki app react-ı singleton-suz, sadə siyahı kimi paylaşır: shared: ['react']. Hook işləyirmi?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Bəli. Hər iki build-də React-in versiyası eynidir, ona görə runtime hər iki app-ə eyni nüsxəni verir. singleton yalnız versiyalar fərqli olanda nəyisə dəyişir."
          />
          <Quiz
            filename="predict.js"
            question="Hər iki app React-i singleton kimi paylaşır. Səhifə hansı app-in nüsxəsini işlədir və onu kim işlədir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Host React-ini birinci qeydə alır, cart-ın istəyini o ödəyir, ona görə cart-ın fallback-i heç fetch olunmur. __FEDERATION__ runtime-ın nəyin paylaşıldığına dair global qeydidir."
          />
          <Quiz
            filename="predict.js"
            question="Bu PR-ı təsdiqləyərdinmi? Cart artıq React-i paylaşır, ona görə host öz shared yazısını silir."
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Xeyr. Host indi bundle-ında bağlı olan React ilə render edir, cart isə share scope-dan öz nüsxəsini alır. Yenə iki nüsxə və hook xəta atır. Paylaşmaq iki tərəfi tələb edir."
          />
        </div>
      </Section>
    </Article>
  )
}
