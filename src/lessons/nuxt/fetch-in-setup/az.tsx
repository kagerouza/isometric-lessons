import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "$fetch in setup". Technical terms (setup, payload, hydration, key, request, API, handler…) and
 * code stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Setup-da fetch etməyin iki yolu',
    caption:
      'Səhifə qiyməti iki dəfə yükləyir: bir dəfə adi $fetch ilə, bir dəfə useFetch ilə. Kodda ikisi də eyni görünür və ikisi də səhifə render olunmazdan əvvəl await edir.',
  },
  {
    title: 'Server-də $fetch route-u birbaşa çağırır',
    caption:
      '/-i server-də render etmək setup-ı işlədir. Öz /api-nə $fetch şəbəkəni buraxır və handler-i eyni prosesdə çağırır: hit 1, qiymət 401.',
  },
  {
    title: 'useFetch də fetch edir və cavabı saxlayır',
    caption:
      'useFetch hit 2-dir, qiymət 402. Fərq sonra olanlardadır: useFetch nəticəsini payload-a, brauzer üçün HTML-in içində göndərilən JSON-a qoyur.',
  },
  {
    title: 'Server HTML-də hər iki qiymət var',
    caption:
      'HTML 401 / 402 deyir. Hələlik səhv heç nə yoxdur: bir request, iki API çağırışı, bir səhifə. Axtarış sistemləri və ilk paint məhz bunu görür.',
  },
  {
    title: 'Brauzerdə açmaq onu yenidən render edir',
    caption:
      'Brauzer yeni request-dir, ona görə server səhifəni yenidən render edir: hit 3 və 4. Onun HTML-i 403 / 404 deyir, payload isə 404 daşıyır.',
  },
  {
    title: 'Hydration setup-ı, onunla da $fetch-i yenidən işlədir',
    caption:
      'Hydrate etmək üçün brauzer setup-ı bir daha işlədir. Adi $fetch artıq işlədiyini bilmir, ona görə real HTTP request göndərir: hit 5, qiymət 405.',
  },
  {
    title: 'useFetch isə payload-u oxuyur',
    caption:
      'useFetch öz key-ini payload-da tapır və request-siz 404 qaytarır. Bütün məqsəd budur: server-də fetch olunur, brauzerdə təkrar istifadə olunur.',
  },
  {
    title: 'İki tərəf razılaşmır',
    caption:
      'Server 403 dedi, brauzer 405 hesabladı. Vue səhifəni brauzerin dəyərinə görə düzəldir və production build-də yalnız bu bir sətri çap edir. Development-də node-u adlandırır.',
  },
  {
    title: 'Ziyarətçi rəqəmin dəyişdiyini görür',
    caption:
      'Səhifə 405 / 404 göstərir: birinci qiymət yüklənmədən sonra dəyişdi, API isə işi iki dəfə gördü. Yavaş API-larda bu görünən yanıb-sönmə və ikiqat yükdür.',
  },
  {
    title: 'Klik handler-ində $fetch doğrudur',
    caption:
      'Klik yalnız brauzerdə, bir dəfə, kimsə istəyəndə işləyir. Təkrar istifadə ediləcək heç nə yoxdur, ona görə burada adi $fetch məhz doğrudur: bir request, hit 6.',
  },
]

export const legend = ['indi işləyir', 'sakit durur', 'bir dəfə fetch olundu, təkrar istifadə olundu', 'ikinci request, fərqlənən dəyər', 'işləmədi']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          İlk ziyarətdə səhifənin setup-ı iki dəfə işləyir: HTML yaratmaq üçün server-də, sonra onu <Term>hydrate</Term>{' '}
          etmək üçün brauzerdə. Setup nə edirsə, iki dəfə edir. <Code>$fetch</Code> adi request-dir: yaddaşı yoxdur, ona
          görə API-dan brauzerdən yenidən soruşur və fərqli cavab ala bilər. <Code>useFetch</Code> (və{' '}
          <Code>useAsyncData</Code>) server-də fetch edir, nəticəni HTML ilə göndərilən <Term>payload</Term>-a qoyur və
          hydration-da yenidən soruşmaq əvəzinə onu <Term>key</Term>-ə görə geri oxuyur.
        </p>
        <KeyList>
          <KeyItem swatch="bg-micro" name="Setup-da useFetch">
            hər səhifə baxışına server-də bir request; brauzer onu təkrar istifadə edir. Səhifənin ilk render-i üçün
            lazım olan data buraya aiddir.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Setup-da $fetch">
            server-də bir request, brauzerdən daha biri. İkiqat yük, cavab arada dəyişibsə isə hydration mismatch.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Handler-də $fetch">
            klik, form submit: bir dəfə, brauzerdə, istəniləndə işləyir. Adi <Code>$fetch</Code>-in yeri buradır.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Server-də şəbəkə yoxdur">
            server render zamanı öz <Code>/api</Code>-nə <Code>$fetch</Code> handler-i eyni prosesdə birbaşa çağırır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Səhifənin render etdiyi data-nı setup-da adi await $fetch ilə yox, useFetch və ya useAsyncData ilə yüklə.',
            '$fetch-i action-lar üçün işlət: klik handler-ləri, form submit-ləri, brauzerdə bir dəfə işləyən şeylər.',
            'Eyni data üçün iki çağırışı bir key-də saxla (eyni URL bunu edir) ki, bir nəticəni paylaşsınlar.',
            'Yalnız brauzerin (səhifə göründükdən sonra) yükləməli olduğu data onMounted-ə və ya server: false ilə useFetch-ə gedir.',
            'Nəsə “Hydration completed but contains mismatches” çap edirsə, setup-da ikinci dəfə fərqli cavab verən kodu axtar.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Development-də hər şey qaydasında görünür">
            Lokal API hər iki dəfə eyni cavab verir, ona görə ikinci request gözdən qaçır. Production-da bu API-a ikiqat
            yük kimi, dəyər dəyişəndə isə yanıb-sönmə kimi görünür (qiymət, stok sayı, timestamp).
          </Trap>
          <Trap title="Tarixlər və təsadüfi dəyərlər">
            Eyni şey heç bir fetch olmadan da baş verir: setup-da <Code>new Date()</Code> və ya <Code>Math.random()</Code>{' '}
            server-ə bir dəyər, brauzerə başqasını verir.{' '}
            <LessonLink course="vue" slug="ssr-and-hydration">
              Vue SSR dərsi
            </LessonLink>{' '}
            hydration-ın nəyi müqayisə etdiyini göstərir.
          </Trap>
          <Trap title="Eyni key, server-də iki request">
            Eyni URL ilə <Code>useFetch</Code> çağıran iki komponent bir nəticəni paylaşır, amma server-də hər çağırış yenə
            də request başladır: default <Code>{"dedupe: 'cancel'"}</Code> birincini atır və yenidən başlayır.{' '}
            <Code>{"dedupe: 'defer'"}</Code> ikincini birincini gözləməyə məcbur edir.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə real Nuxt 4.7 ilə build olunur (production build), Node server-i ilə verilir və headless Edge-də açılır.
            API server-də işləyir, ona görə hər hit, hətta brauzer soruşanda da, <Code>server · </Code> sətridir.
            Production build yalnız qısa mismatch sətrini çap edir; development element-i adlandırır. Qalan sətirlər
            driver olan <Code>run.js</Code>-dən gəlir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bu cart səhifəsini approve edərdinmi? Bir ziyarət üçün cart API neçə dəfə işləyir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. API bir ziyarət üçün iki dəfə işləyir: server render edərkən bir dəfə, brauzer hydrate edəndə yenə. useFetch('/api/cart') işlət ki, brauzer server-in nəticəsini payload-dan təkrar istifadə etsin."
          />
          <Quiz
            filename="predict.js"
            question="İki avatar eyni URL-ə useFetch çağırır. Neçə request, harada?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Hər iki çağırış bir key-i paylaşır, ona görə ikisi də bir nəticəni göstərir və brauzer heç bir request etmir: payload-u oxuyur. Server-də hər çağırış request başladır, çünki default dedupe: 'cancel' onu yenidən başladır; dedupe: 'defer' onu bir edir."
          />
          <Quiz
            filename="predict.js"
            question="Stok sayı onMounted-də fetch olunur. Server HTML-də nə var, brauzer nə göstərir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="onMounted yalnız brauzerdə işləyir, ona görə server HTML ? göstərir, hydration-dan sonra isə bir request gedir. İlk paint-ə lazım olmayan data üçün bu qaydasındadır; server: false ilə useFetch (növbəti dərs) eyni şeyi status ilə edir."
          />
        </div>
      </Section>
    </Article>
  )
}
