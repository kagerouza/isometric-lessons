import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Streaming with loading and Suspense". Technical terms (streaming, Suspense, fallback,
 * shell, chunk, boundary, render, request, response, RSC payload, hydration, layout…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'GET /feed render-ə başlayır',
    caption:
      'Feed dynamic-dir (child-ları connection() çağırır), ona görə hər request-də render olunur. Feed özü async deyil: dərhal qayıdır, içində async child-ları saxlayan iki Suspense boundary var.',
  },
  {
    title: 'Hər iki child suspend olur',
    caption:
      'Weather və News birlikdə başlayır və hər ikisi await-ə çatır. Hər birinin ən yaxın Suspense boundary-si işi götürür və əvəzində fallback-ını render edir.',
  },
  {
    title: 'Shell dərhal göndərilir',
    caption:
      'Next yavaş hissələri gözləmir. Layout, başlıq və hər iki fallback ilk chunk-da gedir. Hər fallback işarələnmiş boşluqda oturur: <template id="B:0">.',
  },
  {
    title: 'RSC payload onunla gəlir',
    caption:
      'HTML-in dalınca bir script hydration üçün RSC payload-ı daşıyır. Weather və News-un yerində "$L9" və "$La" yazılıb: sonra gələcək sətirlər.',
  },
  {
    title: 'Response açıq qalır',
    caption:
      'Brauzer shell-i və fallback-ları indi çəkir. HTTP response hələ açıqdır (chunked, Content-Length yoxdur) və </html> göndərilməyib.',
  },
  {
    title: '~1 s: Weather hazırdır',
    caption: 'Weather-in await-i bitir və o render olunur. Əvvəlcə onun RSC sətri 9 eyni açıq response-a yazılır.',
  },
  {
    title: 'Onun HTML-i gizli gəlir',
    caption:
      'Sonra HTML: body-nin sonunda, öz yerində olmayan <div hidden id="S:0">, üstəlik $RC("B:0","S:0") çağıran script.',
  },
  {
    title: '$RC onu yerinə qoyur',
    caption:
      '$RC B:0 boşluğunu tapır, fallback-ı silir və S:0-ın məzmununu onun yerinə köçürür. Bunun üçün client-də React lazım deyil; sadə DOM işidir.',
  },
  {
    title: '~2 s: News, eyni yolla',
    caption: 'News bir saniyə sonra hazır olur: sətir a, sonra <div hidden id="S:1">, sonra $RC("B:1","S:1"). Hər boundary öz-özünə stream olunur.',
  },
  {
    title: 'Stream bağlanır',
    caption: 'Gözləyən heç nə qalmayıb, ona görə Next </body></html> yazır və response-u bitirir, başlayandan təxminən 2 s sonra.',
  },
  {
    title: 'loading.tsx da eyni şeydir',
    caption:
      'page.tsx-in yanındakı loading.tsx bütün səhifəni bir Suspense-ə bürüyür. O yalnız page özü await edəndə görünür; burada Feed dərhal qayıdır, işi bu iki daxili boundary görür.',
  },
]

export const legend = ['indi render olunur', 'gözləyir / yolda', 'göndərilib / brauzerdə görünür', 'boş / fallback / gizli']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Dynamic səhifə bir yazı yox, bir uzun HTTP response-dur. Next hazır olan hər şeyi (layout-ları, səhifənin
          sinxron hissələrini və hər Suspense <Term>fallback</Term>-ını) ilk chunk kimi göndərir, sonra connection-u açıq
          saxlayır. Child-ları sonra bitən hər boundary eyni response-a əlavə olunur: RSC sətri, gizli <Code>div</Code>-də
          HTML-i və o HTML-i fallback-ın tutduğu boşluğa köçürən kiçik script.
        </p>
        <KeyList>
          <KeyItem swatch="bg-micro" name="Shell">
            layout, başlıq və fallback-lar, hər fallback{' '}
            <Code>{'<!--$?--><template id="B:0">…<!--/$-->'}</Code> içində. Brauzer onu dərhal çəkir.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Sonrakı chunk-lar">
            real məzmunla <Code>{'<div hidden id="S:0">'}</Code>, sonra <Code>{'$RC("B:0","S:0")'}</Code>. Bu əvəzləmə
            sadə DOM işidir və heç bir JavaScript bundle yüklənməmiş baş verir.
          </KeyItem>
          <KeyItem swatch="bg-neutral" name="loading.tsx">
            Next-in sənin üçün <Code>page.tsx</Code> ətrafına qoyduğu Suspense boundary. Eyni mexanizm, bütün səhifə üçün
            bir boundary.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Streaming dynamic route-larda olur. Static səhifə hər şeyi build vaxtı gözləyir və stream ediləsi heç nəyi yoxdur.',
            'İlk chunk Suspense boundary-dən kənardakı hər component-i gözləyir. Orada yavaş olan nə varsa, bütün səhifəni gecikdirir.',
            'Boundary bütün child-larını birdən göstərir: içindəki ən yavaş child qədər gec.',
            'Ayrı boundary-lər bir-birindən asılı olmadan, göründükləri sıra ilə yox, datalarının hazır olduğu sıra ilə stream olunur.',
            'loading.tsx yalnız page component-in özü suspend olanda görünür; qalanını daxili boundary-lər idarə edir.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Suspense-dən kənarda bir yavaş component hər şeyi bloklayır">
            <Code>{'<News />'}</Code>-u bürüməsən, News bitənə qədər response status sətrini belə göndərmir: ~2 s boş ekran,
            sonra bütün səhifə birdən. Heç bir fallback görünmür.
          </Trap>
          <Trap title="Məzmun göstərilməzdən əvvəl gələ bilər">
            İki child-lı boundary-də sürətli child-ın HTML-i tez stream oluna bilər, amma boundary sonuncu child hazır
            olanda bir <Code>$RC</Code> ilə açılır. React bir-birinə yaxın (təxminən 300 ms) gələn açılışları da bir
            paint-də birləşdirir.
          </Trap>
          <Trap title="Proxy və sıxılma stream-i saxlaya bilər">
            Demo xam response-u oxuyur. Next ilə brauzer arasında buffer edən reverse proxy və ya compression qatı
            chunk-ları saxlayıb bir parça kimi çatdıra bilər, bu isə tam streaming olmamağa bənzəyir.
          </Trap>
          <Trap title="Konsol nəyi göstərir">
            Gəliş vaxtları yuvarlaqlaşdırılıb (isti server-də ~0 s 50–60 ms idi). HTML verbatim-dir, amma qısaldılıb: script
            teqləri, inline <Code>$RC</Code> helper-i və RSC payload-ın çoxu kəsilib, <Code>…</Code> ilə işarələnib.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="page.tsx"
            question="loading.tsx və async page. Əvvəl nə gəlir, qalanı nə vaxt?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Next page-i fallback-ı loading.tsx olan Suspense boundary-yə bürüyür. Page 1.5 s await edir, ona görə ilk chunk layout-u və loading fallback-ını daşıyır; page-in HTML-i sonra gizli div-də, əvəzləmə script-ləri ilə gəlir."
          />
          <Quiz
            filename="page.tsx"
            question="News artıq Suspense boundary-nin içində deyil. Nə olur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Shell-ə boundary-dən kənardakı hər component lazımdır. News 2 s çəkir, ona görə o vaxta qədər heç nə (header-lər də) göndərilmir. O vaxt Weather da hazır olur, ona görə inline gedir və fallback-ı heç görünmür."
          />
          <Quiz
            filename="page.tsx"
            question="Hər iki component bir boundary-ni paylaşır. Brauzer 1.3 s-də nə göstərir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Weather-in HTML-i ~1 s-də stream olunur, amma gizli segment-ə. Boundary yalnız hər child hazır olanda açılır, ona görə Loading… News ~2 s-də bitənə qədər qalır."
          />
        </div>
      </Section>
    </Article>
  )
}
