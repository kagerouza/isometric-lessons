import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Talking between apps". Technical terms (props, event, store, singleton, listener, host, remote,
 * mount, build, release…) and code stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Props: host data-nı aşağı ötürür',
    caption:
      "Host mount-u obyektlə çağırır: { user: 'ana' }. Bu ən birbaşa kanaldır və host-u cart-ın mount imzasına bağlayır, onu isə heç bir build yoxlamır.",
  },
  {
    title: 'Cart onları bir dəfə oxuyur',
    caption:
      'Cart props-dan user-i götürür və button çəkir. Prop-un adını hansısa tərəfdə dəyiş, digər tərəf runtime-da, xətasız undefined alır.',
  },
  {
    title: 'Event-lər: cart elan edir, heç kim gözləmir',
    caption:
      'Click-də cart window-da cart:add event-i dispatch edir. Kimin dinlədiyini, ümumiyyətlə dinləyən olub-olmadığını bilmir. Yeganə müqavilə event-in adıdır (göndərirsə, detail-i də).',
  },
  {
    title: 'Host dinləyir',
    caption:
      'Host window-da cart:add-a abunə olur. Səhifədəki istənilən app eynisini edə bilər: event kodu yox, adları bağlayır. Event atılandan sonra əlavə olunan listener onu heç görmür.',
  },
  {
    title: 'Hər iki app-ın import etdiyi store',
    caption:
      'Cart store-u package kimi import edir və store.count-u artırır. Event-dən fərqli olaraq dəyər sonra oxuyan hər kəs üçün orada qalır.',
  },
  {
    title: 'Host onu bir dəfə verir',
    caption:
      'Host öz store.js-ini store açarı ilə singleton kimi paylaşır. Hansı app import etsə də, səhifədə bir instance olur.',
  },
  {
    title: 'Cart nüsxə gətirmir',
    caption:
      'import: false o deməkdir ki, cart-ın build-ində store yoxdur: o, host-unkunu almalıdır. Bu üçünün ən sıx bağıdır: cart gözlədiyi formada store verən host olmadan işləyə bilmir.',
  },
  {
    title: 'Props çatdı',
    caption:
      'Driver cart-ın button-una iki dəfə click edir. Button add for ana deyir: host-un props-u cart-ın koduna çatıb.',
  },
  {
    title: 'Badge paylaşılan store-u oxudu',
    caption:
      'Hər click cart-da store.count-u artırdı və cart:add atdı; host-un listener-i eyni store-u oxuyub 2 çəkdi. Event nə vaxt üçün, store nə üçün.',
  },
]

export const legend = ['indi işdədir', 'sakit duran fayl və ya ayar', 'yükləndi, işlədi, göründü', 'app-lar arasında keçir', 'bu app tərəfindən göndərilmir']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Bir səhifədəki app-lar bir-birinə nəsə deməlidir: kim daxil olub, məhsul əlavə olunub. Seçdiyin hər kanal ayrı
          release edən iki komanda arasında <Term>müqavilədir</Term> və onu build zamanı heç nə yoxlamır: host və cart
          ayrı compile olunur, ona görə adı dəyişmiş sahə brauzerdə sınır. Hər kanalı iki release-i bir-birinə nə qədər
          bağladığına görə seç.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="Props (host → remote)">
            <Code>mount(el, {'{ user }'})</Code>. Birbaşa və açıqdır, amma host remote-un imzasını bilməlidir və data
            yalnız aşağı axır. Hansısa tərəfdə ad dəyişsə, <Code>undefined</Code> kimi üzə çıxır (quiz 1).
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Event-lər (hər kəsdən hər kəsə)">
            <Code>window</Code>-da <Code>new CustomEvent('cart:add')</Code>. Ən boş bağ: yalnız ad və detail-in forması.
            Amma event dəyər yox, andır: gec dinləyən onu qaçırır (quiz 2).
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Paylaşılan store">
            hər iki app-ın import etdiyi, singleton kimi paylaşılan bir module instance-ı. State gec oxuyanlar üçün qalır,
            qiyməti isə ən sıx bağdır: eyni module, eyni forma və onu verən host.
          </KeyItem>
          <KeyItem swatch="bg-neutral" name="import: false">
            remote store-un nüsxəsini göndərmir və host-unkuna güvənir. Bu olmasa, cart öz nüsxəsini bundle edərdi və
            rəqəmlər üst-üstə düşməyənə qədər heç kim fərq etməzdi (quiz 3).
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Seçim">
        <p>
          Host-un bildiyi və remote-un mount zamanı lazım olanı props ilə ver: istifadəçi, dil, base path (
          <LessonLink course="mfe" slug="routing-across-apps">
            routing dərsindəki
          </LessonLink>{' '}
          kimi). Baş vermiş hadisələr üçün, göndərənin kimin reaksiya verdiyi ilə maraqlanmamalı olduğu yerdə event-lərdən
          istifadə et. Paylaşılan store-a yalnız bir neçə app-ın istənilən vaxt oxumalı olduğu state üçün əl at və onu
          public package kimi kiçik və versiyalı saxla. Nümunədəki cütlük geniş yayılıb: store dəyəri saxlayır, event isə
          nə vaxt dəyişdiyini deyir. Event adları bütün səhifə üçün bir namespace-dədir, ona görə onlara komandanın adını
          prefix kimi qoy; <Code>CustomEvent</Code>-in necə hərəkət etdiyi{' '}
          <LessonLink course="web" slug="dom-events">
            DOM events dərsindədir
          </LessonLink>
          .
        </p>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Data-nı props kimi aşağı ötür; mount imzasını public API say və onu belə dəyiş.',
            'Baş vermiş şeyləri namespace-li event-lərlə elan et (cart:add) və gec listener-in onları görəcəyinə güvənmə.',
            'Gec oxuyana lazım olan hər şeyi yalnız event-də yox, state-də saxla.',
            "Store-u yalnız host-un verdiyi singleton kimi paylaş, remote-larda import: false ilə.",
            'Hər kanalı kiçik saxla: nə qədər az sahə keçsə, iki release bir-birindən o qədər az asılıdır.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyər tələlər">
        <Traps>
          <Trap title="Store nüsxəsi build olunur və işləyir">
            <Code>store</Code> əvəzinə <Code>./store.js</Code> import etmək remote-a öz instance-ını verir. Hər iki build
            uğurludur, səhifə yüklənir, event-lər yenə atılır; yalnız dəyərlər səhvdir (quiz 3).
          </Trap>
          <Trap title="Mount ardıcıllığı kimin nəyi eşitdiyini həll edir">
            Cart host listener-ini əlavə etməmiş, <Code>mount</Code> zamanı event ata bilər. Listener-ləri əvvəl əlavə et
            və ya gec oxuyanlar event gözləmək əvəzinə store-u oxusun (quiz 2).
          </Trap>
          <Trap title="Console nəyi göstərir">
            App-lar real webpack 5 və <Code>@module-federation/enhanced</Code> ilə build olunub, kiçik statik server-lərlə
            verilir və headless Edge-də açılır. Driver cart-ın button-una iki dəfə click edir, sonra button-u və host-un
            badge-ini oxuyur.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Cart komandası user prop-unun adını name edir və deploy edir. Host dəyişməyib. Button nə deyir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Host hələ də { user } ötürür, ona görə name undefined-dir və template onu çap edir. Heç bir build uğursuz olmadı, heç nə throw olunmadı: props yalnız iki komandanın intizamının qoruduğu müqavilədir."
          />
          <Quiz
            filename="predict.js"
            question="Cart mount zamanı 2 məhsulu bərpa edir və cart:add atır. Host mount-dan sonra dinləyir. Badge nədir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="0. Event listener yaranmamış atıldı, event-lər isə təkrar oynadılmır. Store-da 2 var; mount-dan sonra store.count-u oxuyan host onu göstərərdi."
          />
          <Quiz
            filename="predict.js"
            question="Bu PR-ı təsdiqləyərdinmi? Cart tək işləyə bilsin deyə öz store.js-ini göndərir. İki click-dən sonra?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Xeyr. Cart indi öz nüsxəsini artırır; host-un listener-i isə hələ də 0 olan host store-unu oxuyur. Event çatır, rəqəmlər uyğun gəlmir, heç bir xəta yoxdur. Store-u paylaşılan saxla, cart-da import: false ilə."
          />
        </div>
      </Section>
    </Article>
  )
}
