import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "When a remote is down". Technical terms (remote, host, import, promise, fallback, error boundary,
 * deploy, runtime, server…) and code stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Host-da yalnız ünvan var',
    caption:
      'Host cart-ı URL kimi tanıyır. Orada server-in cavab verib-verməməsi runtime-da bəlli olur: o çökə bilər, deploy-un ortasında ola bilər və ya istifadəçinin şəbəkəsi onu bloklaya bilər.',
  },
  {
    title: 'Host əvvəlcə öz hissəsini çəkir',
    caption:
      'bootstrap.js mağazanın öz məzmununu və cart üçün boş slot-u səhifəyə qoyur. Burada heç nə cart-ın əlçatan olmasından asılı deyil.',
  },
  {
    title: 'Remote-u tuta biləcəyin yerdə import et',
    caption:
      'import() promise qaytarır. Cart-ın entry-si yüklənə bilməsə, bu promise bütün module-u kodu işləməzdən əvvəl yıxmaq əvəzinə bu try-ın içində reject edir.',
  },
  {
    title: 'Fallback yalnız cart-ın slot-unda',
    caption:
      'catch cart-ın yerinə qısa mesaj yazır və səbəbi log edir. Xəta yalnız uğursuz olan slot-un içində qalır.',
  },
  {
    title: 'Cart işləyəndə',
    caption:
      'Səhifə Shop-u çəkir, cart-ın entry-sini və chunk-ını :3001-dən fetch edir, cart öz slot-unu doldurur. catch heç işləmir.',
  },
  {
    title: 'Cart-ın server-i çökür',
    caption:
      "stop('cart') cart-ın server-ini bağlayır, crash və ya sınmış deploy kimi. Host-a toxunulmur, o yenə :3000-dən main.js verir.",
  },
  {
    title: 'Yalnız cart-ın slot-u itir',
    caption:
      'Reload-dan sonra remoteEntry.js üçün script tag-i uğursuz olur, runtime RUNTIME-008 ilə reject edir, catch isə fallback-i göstərir. Shop yerindədir.',
  },
  {
    title: 'Host deploy-u olmadan geri qayıdır',
    caption:
      "start('cart') server-i qaytarır və növbəti səhifə yüklənməsi cart-ı yenə göstərir. Heç kim host-u rebuild və ya redeploy etmədi.",
  },
]

export const legend = ['indi işdədir', 'sakit duran fayl və ya ayar', 'yükləndi, işlədi, göründü', 'app-lar arasında keçir və ya uğursuz oldu', 'burada istifadə olunmur']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Remote başqa komandanın server-idir, server-lər isə çökür. Xətanın qiyməti host-un remote-u necə import
          etməsindən asılıdır. <Term>Statik import</Term> (<Code>import {'{ mount }'} from 'cart/Cart'</Code>) remote-u
          import edən module-un qrafının hissəsinə çevirir: o yüklənə bilməsə, həmin module bir sətir də işlətmir və
          module-un çəkəcəyi hər şey onunla gedir. <Term>Dinamik import</Term> (<Code>await import('cart/Cart')</Code>)
          eyni xətanı kodun bir yerində reject olunan promise-ə çevirir, orada onu tutub fallback çəkə bilərsən.{' '}
          <LessonLink course="js" slug="es-modules">
            ES modules dərsi
          </LessonLink>{' '}
          iki formanın fərqini izah edir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="Statik import">
            remote module-un gövdəsi işləməzdən əvvəl yüklənir. Remote çöksə: gövdə yox, boş səhifə, tutulmamış{' '}
            <Code>RUNTIME-008</Code>.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="try içində import()">
            module əvvəlcə öz məzmununu çəkir; xəta <Code>await</Code>-də reject olur.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Fallback">
            kiçik, lokal və yalnız remote-un slot-unda: mesaj, link və ya heç nə.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Bərpa">
            host səhifə yüklənmələri arasında xətanı yadda saxlamır. Remote qayıdanda növbəti yüklənmə onu host deploy-u
            olmadan istifadə edir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="React-də eyni fikir">
        <p>
          React host-unda <Code>React.lazy(() =&gt; import('cart/Cart'))</Code> dinamik import-dur, onun ətrafındakı{' '}
          <Term>error boundary</Term> isə catch: lazy komponentin promise-i reject olanda React render zamanı xəta atır və
          bütün ağacı unmount etmək əvəzinə ən yaxın boundary öz fallback-ini çəkir. Bir boundary-ni app-in yox, hər
          remote-un ətrafına qoy ki, xəta yalnız həmin remote-un hissəsini aparsın.{' '}
          <LessonLink course="react" slug="forms-error-boundaries">
            Error boundary dərsi
          </LessonLink>{' '}
          boundary-nin necə tutduğunu göstərir,{' '}
          <LessonLink course="react" slug="suspense-use">
            Suspense
          </LessonLink>{' '}
          isə remote yolda olarkən yüklənmə vəziyyətini izah edir.
        </p>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            "Remote-ları import() (və ya React.lazy) ilə yüklə və xətanı remote-un istifadə olunduğu yerdə tut.",
            'Hər hansı remote-u await etməzdən əvvəl host-un öz məzmununu çək.',
            'Hər fallback-i remote-un slot-unda saxla; səhifəyə bir yox, hər remote-a bir boundary.',
            'Yalnız fallback-i yox, xətanı da log et: hər şeyi tutan catch kəsinti olmayan xətaları da gizlədir (quiz 2).',
            'Çağırışı try-a bükmək statik import üçün heç nə etmir: import try yaranmamış uğursuz olur.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyər tələlər">
        <Traps>
          <Trap title="Remote-un adı ilə üst-üstə düşən id">
            webpack remote-u global-dır: <Code>window.cart</Code>. <Code>id="cart"</Code> olan element də{' '}
            <Code>window.cart</Code> yaradır, runtime elementi container sanır, sonra onda <Code>init</Code> tapmır (
            <Code>RUNTIME-002</Code>). Cart işləyir, səhifə isə yenə fallback göstərir. Element id-ləri ilə toqquşa
            bilməyən federation adları seç.
          </Trap>
          <Trap title="Yavaş remote ölüdən pisdir">
            Rədd edilən bağlantı burada olduğu kimi dərhal uğursuz olur. Bağlantını qəbul edib heç cavab verməyən server
            script-i yüklənmədə saxlayır; federation SDK default olaraq 20 saniyədən sonra təslim olur, o vaxta qədər slot
            yüklənmə vəziyyətini göstərir. Vacib remote-lar üçün import-u daha qısa timeout ilə yarışdır.
          </Trap>
          <Trap title="Console nəyi göstərir">
            App-lar real webpack 5 və <Code>@module-federation/enhanced</Code> ilə build olunub, kiçik statik server-lərlə
            verilir və headless Edge-də açılır. <Code>stop('cart')</Code> cart-ın server-ini bağlayır,{' '}
            <Code>start('cart')</Code> yenidən açır; <Code>show</Code> səhifəni reload edir və <Code>#root</Code>-un
            dediyini çap edir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Host cart-ı statik import edir, cart-ın server-i isə çöküb. Shop yenə görünürmü?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. 'cart/Cart' yüklənməyincə bootstrap.js işləyə bilmir, ona görə onun Shop-u çəkən ilk sətri heç işləmir. Bir remote çökdüyü üçün bütün səhifə boşdur."
          />
          <Quiz
            filename="predict.js"
            question="Cart işləyir. Host slot-unun adını id=&quot;cart&quot; edib. Səhifə nə göstərir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Fallback-i. Element window.cart-ı yaradır, runtime onu cart-ın container-i sanır, onda init tapmır və RUNTIME-002 ilə reject edir. catch bunu 'unavailable' kimi gizlədir; yalnız log olunan mesaj bunun kəsinti olmadığını deyir."
          />
          <Quiz
            filename="predict.js"
            question="Bu PR-ı təsdiqləyərdinmi? mount()-u try/catch-ə bükür. Cart çökəndə səhifə nə göstərir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Xeyr. Yuxarıdakı import hələ də statikdir, ona görə module try-a çatmamış uğursuz olur və səhifə boş qalır. Qoruma import-un özünün ətrafında olmalıdır: try içində await import('cart/Cart')."
          />
        </div>
      </Section>
    </Article>
  )
}
