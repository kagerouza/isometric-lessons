import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "A request's journey". Technical terms (request, proxy, route, layout, page,
 * Server Component, payload, hydration, chunk, prefetch, segment, header…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Build route cədvəli qoyub',
    caption:
      'next build proxy.ts-i compile edib və hər iki page-i ƒ ilə işarələyib: dinamik, tələb olunanda render olunur, çünki connection()-u await edirlər. Yalnız daxili /_not-found prerender olunub (○). Ziyarətçi üçün hələ heç nə işləməyib.',
  },
  {
    title: 'Brauzer / istəyir',
    caption:
      'URL-i yazmaq adi document request göndərir. Onda RSC header-i yoxdur, ona görə cavab brauzerin tək başına göstərə biləcəyi tam HTML səhifə olmalıdır.',
  },
  {
    title: 'Əvvəl proxy.ts işləyir',
    caption:
      'Hələ heç bir route seçilməmiş request proxy-dən keçir. Path matcher-ə uyğundur, ona görə log yazır və NextResponse.next() request-i dəyişmədən buraxır.',
  },
  {
    title: 'Route uyğunlaşır',
    caption:
      '/ app/page.tsx-ə uyğun gəlir, cədvəldə ƒ-dir, deməli build-dən göndəriləcək fayl yoxdur: indi render olunur. Yoldakı fayllar, app/layout.tsx, sonra app/page.tsx, bir ağac olur.',
  },
  {
    title: 'RootLayout render olunur',
    caption: 'Root layout Server Component-dir. Server-də işləyir və children üçün boşluq qoyaraq <html> və <body> qaytarır.',
  },
  {
    title: 'Home render olunur, Like isə reference-dir',
    caption:
      "Home connection()-u await edir və log yazır. <Like /> 'use client' faylından gəlir, ona görə Server Component render-i onu çağırmır: Like-ın JS chunk-ına pointer və props-unu qoyur.",
  },
  {
    title: 'Bir response: əvvəl HTML',
    caption:
      'Eyni keçiddə Next bu nəticəni HTML-ə çevirir. Like-ın düyməsi də markup-dadır: client component-lər server-də HTML-ə render olunur. Effect-i hələ işləməyib, düymə hələ heç nə etmir.',
  },
  {
    title: 'RSC payload da onunla gəlir',
    caption:
      'Eyni HTML-in aşağısında <script> payload-u self.__next_f-ə push edir. 12-ci sətir Like-ın chunk-ını və export adını göstərir; 6-cı sətir Home-un nəticəsidir, Like-ın yerində $L12 var.',
  },
  {
    title: 'JS chunk-lar proxy-ni keçmir',
    caption:
      'HTML-in script tag-ları /_next/static-dən yeddi chunk yükləyir: React, router və Like-ı saxlayan kiçik chunk. Matcher o path-i çıxarır, ona görə proxy onlar üçün heç nə yazmır.',
  },
  {
    title: 'Hydration',
    caption:
      'React ağacı Home-u yenidən işlətməklə yox, payload sətirlərindən qurur və ekrandakı HTML-ə bağlayır. İşlətdiyi yeganə component kodu Like-dır; onun effect-i brauzerdə log yazır.',
  },
  {
    title: '<Link> /about-u prefetch edir',
    caption:
      'Link ekrandadır, ona görə router /about-u prefetch edir: Next-Router-Prefetch ilə iki RSC request. Hər ikisi proxy-dən keçir, amma About dinamikdir, ona görə render yox, route-un formasını gətirirlər.',
  },
  {
    title: 'Klik: soft navigation',
    caption:
      'Bu dəfə document request yoxdur. Router /about?_rsc=…-ni RSC: 1 və brauzerin artıq saxladığı segment-ləri sadalayan Next-Router-State-Tree header-i ilə istəyir. Proxy yenə işləyir.',
  },
  {
    title: 'Yalnız About render olunur',
    caption:
      'Bu dəfə “render RootLayout” yoxdur. State tree deyir ki, root layout brauzerdə artıq var, ona görə server yalnız dəyişən segment-i render edir: About.',
  },
  {
    title: 'Yalnız payload, HTML yox',
    caption:
      'Cavab text/x-component-dir: sətirlər, HTML səhifə yox. React page segment-ini yerindəcə dəyişir. <html> və <body> qalır, Home-un Like-ı unmount olur, URL reload olmadan dəyişir.',
  },
]

export const legend = ['indi işləyir', 'göndərilib / hydrate olunub', 'network, dinamik route', 'prerender olunub', 'boş, interaktiv deyil']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          İlk ziyarət bir body-də iki şey qaytaran <Term>bir document request-dir</Term>: indi çəkiləcək HTML və React-in
          server-dən yenidən soruşmadan idarəni götürməsi üçün <Code>self.__next_f.push</Code> script-ləri kimi daxil
          edilmiş <Term>RSC payload</Term>. Sonrakı hər <Code>{'<Link>'}</Code> kliki <Term>yalnız payload request-idir</Term>:
          içəri <Code>RSC: 1</Code>, çölə <Code>text/x-component</Code>, və yalnız brauzerdə olmayan segment-lər render
          olunur.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="Proxy">
            routing-dən əvvəl matcher-in qəbul etdiyi hər request-də işləyir, həm document, həm RSC fetch. Statik
            chunk-lar adətən çıxarılır.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Server render">
            uyğun path-in layout-ları və page-i, Server Component kimi. Client component-lər payload-da reference, HTML-də
            adi markup olur.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Hydration">
            React payload sətirlərini oxuyur, yalnız onların göstərdiyi client chunk-ları yükləyir və mövcud DOM-a
            bağlanır. Server component-lər brauzerdə heç vaxt işləmir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'proxy.ts ən əvvəl, route uyğunlaşmamışdan qabaq, matcher-in qəbul etdiyi hər path üçün işləyir.',
            'next build-in route cədvəli növbəti addımı həll edir: ○ prerender olunmuş faylı verir, ƒ indi render edir.',
            'Document request sonuna RSC payload daxil edilmiş HTML alır; onun üçün ikinci fetch yoxdur.',
            'Hydration ağacı payload-dan qurur. Component kodu kimi yalnız "use client" modulları göndərilir.',
            '<Link> naviqasiyası RSC: 1 və router state tree göndərir, text/x-component alır. Ortaq layout-lar yenidən render olunmur.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Matcher-siz proxy hər şeyi görür">
            Bu nümunədən <Code>matcher</Code>-i sil, terminal hər chunk üçün bir{' '}
            <Code>proxy GET /_next/static/chunks/….js</Code> və <Code>/favicon.ico</Code> ilə dolacaq. Ağır işi
            proxy-dən kənarda saxla və ya statik path-ləri çıxar.
          </Trap>
          <Trap title="Layout-dakı log hər naviqasiyada deyil">
            <Code>render RootLayout</Code> document request üçün çap olundu, klik üçün yox. Hər naviqasiyada işləməli
            kod ortaq layout-a aid deyil.
          </Trap>
          <Trap title="Prefetch-lər proxy-yə düşür">
            Klikdən əvvəlki iki <Code>proxy GET /about</Code> sətri prefetch-lərdən gəldi. Proxy çağırışlarını səhifə
            baxışı kimi saymaq artıq sayır; <Code>Next-Router-Prefetch: 1</Code> header-i onları ayırır.
          </Trap>
          <Trap title="Bu console-dakı dəyərlər build-dən build-ə dəyişir">
            <Code>_rsc</Code> query-si, chunk fayl adları və <Code>62836</Code> kimi module id-lər build-lər arasında
            dəyişir; burada <Code>…</Code> ilə qısaldılıb. Headless brauzer <Code>/favicon.ico</Code> üçün 404 da yazdı,
            o çıxarılıb.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="page.tsx"
            question="About-u statik et. Server nə çap edir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation='About indi ○ statikdir: "render About" bir dəfə, next build zamanı çap olundu. İki prefetch proxy-dən keçir və prerender olunmuş payload-u gətirir, ona görə klik heç bir request etmir və heç nə render olunmur.'
          />
          <Quiz
            filename="page.tsx"
            question="/about-da reload: hansı component-lər render olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Reload RSC header-i və state tree olmayan document request-dir. Brauzer heç nə saxlamır, ona görə server bütün yolu, layout da daxil, yenidən render edir və HTML ilə cavab verir."
          />
          <Quiz
            filename="terminal"
            question="Router-siz RSC request: nə qayıdır?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="_rsc query-si olmadan Next əvvəl redirect edir. Növbəti request-ə HTML yox, payload ilə cavab verilir, amma client-in hansı segment-ləri saxladığını heç nə demədi, ona görə RootLayout da render olunur. Router-in state-tree header-i skip etməyə imkan verən şeydir."
          />
        </div>
      </Section>
    </Article>
  )
}
