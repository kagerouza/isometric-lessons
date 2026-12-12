import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Request memoization". Technical terms (request, render, memo, cache(), fetch,
 * layout, page, route handler, promise, hit, miss…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Dinamik route',
    caption:
      'Build /u/[id]-ni ƒ ilə işarələyir: əvvəlcədən heç bir səhifə yaradılmayıb, ona görə hər request layout-u, page-i və Avatar-ı server-də render edir.',
  },
  {
    title: 'Request 1 təzə memo alır',
    caption:
      'GET /u/1 gəlir. Render-dən əvvəl React bu render üçün boş memo qurur: cache() nəticələri və GET fetch-lər üçün request-ə aid anbar.',
  },
  {
    title: 'İlk getUser çağırışı: miss',
    caption:
      "Layout getUser('1')-i çağırır. O arqumentlə hələ heç nə saxlanmayıb, ona görə funksiyanın gövdəsi işləyir və bir dəfə log edir. Memo qaytarılan promise-i saxlayır.",
  },
  {
    title: 'İlk fetch: handler işləyir',
    caption:
      "getPlan() /api/plan-ı GET ilə fetch edir. Bu render-də o URL-in ilk fetch-idir, ona görə həqiqətən göndərilir: route handler hit 1 sayır.",
  },
  {
    title: 'Layout-un datası hazırdır',
    caption: 'Hər iki nəticə artıq memo-dadır. Layout log edir və page-in ətrafında section-unu render edir.',
  },
  {
    title: 'Page yenə soruşur: hit',
    caption:
      "Page eyni arqumentlə getUser('1')-i çağırır və saxlanmış promise-i geri alır. Gövdə işləmir, ona görə ikinci 'getUser 1' sətri yoxdur.",
  },
  {
    title: 'Eyni fetch dedupe olunur',
    caption:
      'getPlan() eyni URL-ə eyni GET-i göndərir. Next memo-dakı response-u qaytarır, handler çağırılmır və sayğacı 1-də qalır.',
  },
  {
    title: 'İç-içə component, yenə bir çağırış',
    caption:
      'Avatar yalnız id alır və user-i özü yükləyir, prop drilling olmadan. Bu da hit-dir. Üç component soruşdu; getUser bir dəfə işlədi.',
  },
  {
    title: 'Response memo-nu bitirir',
    caption:
      'HTML 200 və no-store Cache-Control ilə göndərilir. Render bitdi, memo da onunla birlikdə atılır. Növbəti ziyarətçi üçün heç nə saxlanmır.',
  },
  {
    title: 'Request 2: yenə miss',
    caption:
      "Bir saniyə sonra eyni URL. Bu render yeni, boş memo ilə başlayır, ona görə getUser('1') yenə işləyir və yenə log edir. Eyni arqument, fərqli request.",
  },
  {
    title: 'Handler hit 2 sayır',
    caption:
      'Fetch yeni memo-da da miss-dir, ona görə handler işləyir: hit 2. Memoization bir render-in içindəki çağırışlara qənaət edir; request-lər arasında cache deyil.',
  },
  {
    title: 'Hər request-də eyni qənaət',
    caption:
      'Page və Avatar yeni memo-ya əvvəlki kimi hit edir. Neçə component soruşsa da, hər request bir getUser və bir fetch üçün ödəyir.',
  },
]

export const legend = ['indi işləyir', 'memo-dakı nəticə', 'render olunub, response-dadır', 'request-ə aid / şəbəkə', 'miss', 'boş / atılıb']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Bir request bir ağac render edir: layout, page və onların içindəki hər şey. Həmin render boyu React{' '}
          <Term>memo</Term> saxlayır. <Code>cache()</Code>-ə bükülmüş funksiya nəticəsini arqumentləri altında saxlayır,
          Next isə hər <Code>GET</Code> <Code>fetch</Code>-i URL və option-ları altında saxlayır. Eyni render-də yenə
          soruşan istənilən component saxlanmış promise-i alır. Response bitəndə memo atılır.
        </p>
        <p className="mt-4">
          Buna görə <Code>getUser(id)</Code>-ni user lazım olan hər yerdə çağıra bilərsən: layout-da, page-də və dərindəki
          child-da. Yuxarıda bir dəfə fetch edib props-u aşağı ötürməyə ehtiyac yoxdur.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="Miss">
            bu render-də bu arqumentlərlə ilk çağırış. Gövdə işləyir (və ya fetch göndərilir) və promise saxlanır.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Hit">
            eyni render-də eyni arqumentlərlə sonrakı çağırış. Saxlanmış promise-i alır; heç nə işləmir.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Request-ə aid">
            yeni request boş memo ilə başlayır, ona görə ilk çağırış yenə miss olur. Ziyarətçilər arasında və ya eyni
            URL-in iki yüklənməsi arasında heç nə paylaşılmır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'cache(fn) memoize olunmuş funksiya qaytarır. Bir server render-i zamanı eyni arqumentlərlə çağırışlar bir nəticəni paylaşır.',
            "Arqumentlər bir-bir Object.is ilə müqayisə olunur: '1' və 1 fərqli key-lərdir, eyni məzmunlu iki object literal da iki key-dir.",
            "GET ilə fetch da eyni cür memoize olunur, URL və option-lar üzrə, hətta cache: 'no-store' ilə də. POST və digər method-lar heç vaxt memoize olunmur.",
            'Memo server-də bir render boyu yaşayır. Növbəti request və ya sonrakı naviqasiya boş başlayır.',
            'Yalnız dəyər yox, promise saxlanır, ona görə eyni anda render olub eyni anda soruşan component-lər də bir çağırışı paylaşır.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Memoization caching deyil">
            Bu dərsdəki handler bir dəfəlik yox, hər request üçün bir hit sayır. Nəticəni request-lər arasında saxlamaq üçün
            əsl cache lazımdır (<Code>&apos;use cache&apos;</Code>, CDN, verilənlər bazası). <Code>cache()</Code> yalnız bir
            render-in içindəki təkrar işi aradan qaldırır.
          </Trap>
          <Trap title="Cache olunan funksiyanı bir dəfə, module səviyyəsində yarat">
            Component-in içində çağırılan <Code>cache()</Code> component hər dəfə render olanda öz boş anbarı olan yeni
            funksiya yaradır, ona görə o component-in iki instance-ı onu iki dəfə işlədir. Bükülmüş funksiyanı{' '}
            <Code>lib/user.ts</Code> kimi module-dan export et.
          </Trap>
          <Trap title="Yalnız React render-inin içində">
            Memo Server Component-lər render olunarkən mövcuddur. Route Handler-in və ya React-dən kənar kodun qoşulacağı
            render yoxdur: handler-də <Code>cache()</Code> funksiyasını və ya eyni GET-i iki dəfə çağırmaq onu iki dəfə
            işlədir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="page.tsx"
            question="getUser-in cache() bükücüsü yoxdur. Bir request: server nə log edir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="cache() olmadan bu adi async funksiyadır, ona görə hər çağırış gövdəni işlədir: page-də iki dəfə, Badge-də bir dəfə."
          />
          <Quiz
            filename="page.tsx"
            question="Hər iki funksiya page-dən və Child-dan çağırılır. Handler GET və POST üçün bir sayğac paylaşır. Nə log edir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="POST request-lər heç vaxt memoize olunmur, ona görə hər iki save handler-ə çatır. GET isə cache: 'no-store' ilə də render boyu memoize olunur, ona görə ikinci load birincinin response-unu alır və handler yalnız bir GET görür."
          />
          <Quiz
            filename="page.tsx"
            question="Eyni funksiya, fərqli görünən arqumentlər. Bir request nə log edir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Memo hər arqumenti Object.is ilə müqayisə edir. '1' string-i və 1 number-i iki key-dir (Child-dakı getUser(1) ikincisinə hit edir). Hər { id: 1 } literal-ı yeni obyektdir, ona görə getOrg hər iki dəfə miss olur."
          />
        </div>
      </Section>
    </Article>
  )
}
