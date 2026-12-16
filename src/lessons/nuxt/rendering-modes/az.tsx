import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Rendering modes". Technical terms (render, SSR, prerender, swr, cache, route, shell, build,
 * request, crawler…) and code stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Bir config, hər route-a bir qayda',
    caption:
      'nuxt.config-dəki routeRules URL pattern-lərini necə render olunduqlarına bağlayır. Burada hər səhifə eyni fayldır, [name].vue; yalnız qayda fərqlidir. Qaydası olmayan route-lar hər request-də server-də render olunur.',
  },
  {
    title: 'prerender: build zamanı render',
    caption:
      '/about üçün build özü səhifəni request edir və HTML-i fayl kimi saxlayır. build · prerender sətri budur. Server /about-u bir daha heç vaxt render etməyəcək.',
  },
  {
    title: 'Default hər request-də render edir',
    caption:
      '/home-un qaydası yoxdur, ona görə server səhifənin setup-ını işlədir və request üçün təzə HTML render edir. render home server sətri o işdir.',
  },
  {
    title: 'Və növbəti üçün yenə',
    caption:
      '/home üçün ikinci request yenidən render edir: eyni iş, eyni HTML. İstifadəçiyə görə və ya hər saniyə dəyişən səhifələr üçün yaxşıdır; dəyişməyənlər üçün boşa gedir.',
  },
  {
    title: 'Prerender olunmuş səhifələr fayldır',
    caption:
      '/about üçün hər iki request tam content alır və render sətri çap etmir: server build-in yazdığı faylı göndərir. Statik hosting qədər sürətlidir və növbəti build-ə qədər dondurulub.',
  },
  {
    title: 'swr: bir dəfə render, sonra cache',
    caption:
      'swr: 60 /news-u ilk request-də render edir və HTML-i saxlayır. 60 saniyə ərzində sonrakı request-lər cache-dəki nüsxəni alır, köhnəlmiş nüsxə isə arxa planda yenilənir.',
  },
  {
    title: 'İkinci request cache hit-dir',
    caption:
      'İkinci /news request-inin content-i var, render sətri yoxdur: cache-dən gəldi. Səhifə cache-in icazə verdiyi qədər təzədir, server isə heç bir iş görmədi.',
  },
  {
    title: 'ssr: false boş shell göndərir',
    caption:
      '/app yalnız brauzerdə render olunur. Server səhifə content-i və render sətri olmadan tətbiqin shell-ini qaytarır, ona görə crawler-lər və link preview-lar heç nə görmür.',
  },
  {
    title: 'Brauzer onu render edir',
    caption:
      '/app-ı brauzerdə açmaq JavaScript-i yükləyir və o, səhifəni orada render edir. Content yalnız bundan sonra görünür: login arxasındakı dashboard-lara uyğundur, landing səhifələrə yox.',
  },
  {
    title: 'Dörd mode, bir tətbiq',
    caption:
      'Brauzer render edəndən sonra paraqraf yerindədir. Bir tətbiq HTML yaratmağın dörd yolunu qarışdırdı: hər request-də, build zamanı, cache-dən və brauzerdə, hər route üçün ayrıca seçilib.',
  },
]

export const legend = ['işdə olan request və ya qayda', 'dayanmış qayda və ya nüsxə', 'qaydanın dediyi kimi verildi', 'yenə render olundu və ya boş shell', 'iştirak etmir']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Nuxt səhifəsi Vue component-idir; onun <Term>nə vaxt və harada</Term> HTML-ə çevrilməsi ayrıca qərardır və
          hər route üçün <Code>routeRules</Code>-da verilir. Bu nümunədəki eyni <Code>[name].vue</Code> dörd yolla render
          olunur. Hər route üçün sual budur: bu səhifəni kim görür və nə qədər tez-tez dəyişir?
        </p>
        <KeyList>
          <KeyItem swatch="bg-micro" name="Qayda yoxdur: SSR">
            server hər request-də render edir. İstifadəçiyə və ya saniyəyə görə fərqlənən səhifələr üçün düzdür; hər
            render-in pulunu ödəyirsən.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="prerender: true">
            build bir dəfə render edir, fayl kimi verilir. Növbəti deploy-a qədər hamı üçün eyni HTML.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="swr / isr">
            ilk request-də render olunur, cache-lənir, köhnələndə arxa planda yenilənir (<Code>swr: 60</Code> = 60
            saniyə).
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="ssr: false">
            server boş shell göndərir; brauzer render edir. Server işi yoxdur, JavaScript olmadan content yoxdur.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Cookie, header və ya istifadəçini oxuyan səhifəni heç vaxt prerender və ya cache etmə: hamı birinci gələn üçün (və ya heç kim üçün) yaradılmış nüsxəni alır.',
            'Hamı üçün eyni olan və deploy-da dəyişən səhifələri prerender et: docs, marketing, blog post-ları.',
            'Gün ərzində dəyişən və bir az köhnə ola bilən public səhifələr üçün swr və ya isr işlət.',
            'ssr: false-u SEO-nun və ilk paint-in vacib olmadığı login arxasındakı səhifələrə saxla.',
            '/blog/** kimi pattern yalnız build-in link-ləri izləyərək tapa bildiyi səhifələri prerender edir; qalanlarını nitro.prerender.routes-da sadala.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Cache-lənmiş səhifə bir istifadəçinin səhifəsidir">
            <Code>swr</Code> ilə birinci ziyarətçinin render-i sonrakı ziyarətçilərin aldığıdır. O render cookie
            oxuyubsa, sonrakılar başqasının adını görür.{' '}
            <LessonLink course="web" slug="caching">
              Web caching dərsi
            </LessonLink>{' '}
            eyni səhvi CDN-lərlə göstərir.
          </Trap>
          <Trap title="ssr: false crawler-lər üçün görünməzdir">
            HTML-də content yoxdur, ona görə link preview-lar və JavaScript işlətməyən crawler-lər boş səhifə görür.
            Brauzer də bundle yüklənib işləyənə qədər heç nə göstərmir.
          </Trap>
          <Trap title="Buradakı cache yaddaşdadır">
            Bu nümunədəki swr cache-i server prosesində yaşayır. Bir neçə server və ya serverless host ilə Nitro-nun
            storage-ını (Redis, KV store) konfiqurasiya etməsən və ya CDN-ə cache-lətməsən, hər instance-ın öz nüsxəsi olur.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə real Nuxt 4.7 ilə build olunur (production build) və Node ilə verilir.{' '}
            <Code>build · prerender</Code> build-in render etdiyi səhifədir; onun render sətri build zamanı çap olunub və
            göstərilmir. <Code>server · </Code> sətirləri request zamanı render-lərdir, ona görə sətrin olmaması heç nə
            render olunmadığı deməkdir. Qalanını driver, <Code>run.js</Code> çap edir; son hissə <Code>/app</Code>-ı
            headless Edge-də açır.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="/account-u prerender etməyi approve edərdinmi? Ana cookie-sini göndərəndə nə görür?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. Build /account-u bir dəfə, cookie-siz render edib, ona görə faylda Hi, guest yazılıb. Hər istifadəçi hansı cookie-ni göndərməsindən asılı olmayaraq o faylı alır. İstifadəçiyə görə səhifələri SSR-ə burax."
          />
          <Quiz
            filename="predict.js"
            question="swr: 60 ilə /feed-ə üç request. Səhifə neçə dəfə render olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Bir dəfə. İlk request render edir və HTML-i cache-ləyir; 60 saniyə ərzindəki növbəti ikisi cache-dən verilir."
          />
          <Quiz
            filename="predict.js"
            question="/blog/**-da prerender: true var, amma /blog/hello-ya heç nə link vermir. Request-də nə olur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Build yalnız link-ləri crawl edərək tapdığı səhifələri prerender edir, /blog/hello-ya isə heç biri işarə etmir, ona görə fayl yoxdur. Server onu request-də render edir: statik fayl yox, 200 və render sətri alırsan."
          />
        </div>
      </Section>
    </Article>
  )
}
