import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Files become a tree". Technical terms (layout, page, segment, boundary, fallback,
 * Suspense, error boundary, Server Component, fiber, stream, flush…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Altı fayl, iki qovluq',
    caption:
      'Qovluqlar URL-i verir: app/shop /shop-dur. Fayl adları ayrılmış rollardır. Build yalnız route-ları sadalayır: page searchParams oxuduğu üçün /shop ƒ-dir, not-found.tsx isə prerender olunmuş /_not-found oldu.',
  },
  {
    title: 'Root layout ən çöldədir',
    caption:
      '/shop üçün request qovluqları app/-dan aşağı gəzir. app/layout.tsx ağacın başıdır: hər URL üçün hər şey onun {children}-ı içində render olunur.',
  },
  {
    title: 'not-found.tsx altdakını bürüyür',
    caption:
      'Root qovluğun not-found.tsx-i RootLayout-un içində, app/shop-un ətrafında boundary olur. Onun element-i əvvəlcədən qurulub fallback kimi ötürülür, ona görə səhifəsini tapan request-də də “render NotFound” çap olunur.',
  },
  {
    title: 'ShopLayout içəri yerləşir',
    caption:
      'app/shop/layout.tsx növbəti səviyyədir. Onun <section> və <nav>-ı /shop altındakı hər şeyi bürüyür, {children}-ı isə shop qovluğunun öz boundary-lərinin yeridir.',
  },
  {
    title: 'error.tsx layout-un içindədir',
    caption:
      'error.tsx ShopLayout-un ətrafında yox, onun children-ında yerləşən error boundary olur. Client component olmalıdır: tutma brauzerdə baş verir. Heç nə sınmayıb, ona görə ShopError reference olaraq qalır.',
  },
  {
    title: 'loading.tsx Suspense olur',
    caption: 'Error boundary-nin içində loading.tsx page-i bürüyən Suspense boundary-nin fallback-idir. Loading page-in qardaşıdır: ekranda ya biri, ya digəri olur.',
  },
  {
    title: 'Page render olunur və gözləyir',
    caption: 'page.tsx ən içdəki node-dur. Log yazır, sonra datası üçün bir saniyə gözləyir. Ondan yuxarıdakı hər şey artıq hazırdır.',
  },
  {
    title: 'İlk flush: fallback',
    caption:
      'Next gözləmir. HTML ShopLayout-un <section>-ı ilə gedir, içində isə <p>Loading…</p> ətrafında <!--$?--> Suspense marker-ləri. Markup-ın özü yığılma sırasını göstərir.',
  },
  {
    title: 'Page stream olunur',
    caption: 'Bir saniyə sonra page-in <ul>-u eyni response-un aşağısında gizli <div id="S:0">-da gəlir və $RC onu B:0 slot-una qoyur. Fallback getdi; <nav> heç yerindən tərpənmədi.',
  },
  {
    title: 'React əslində nəyi mount etdi',
    caption:
      'next dev altında <ul>-dan yuxarı fiber-ləri gəzmək eyni sıranı verir. <body> altında root-un boundary-ləri, yalnız not-found aktivdir. <section> altında error handler, sonra Suspense. Server component-lər fiber qoymur, yalnız HTML-lərini.',
  },
  {
    title: '?fail=1: page throw edir',
    caption:
      'Eyni ağac, amma page gözləmədən sonra throw edir. Server error-u log edir. Loading HTML-i artıq status 200 ilə gedib, ona görə status indi dəyişə bilməz.',
  },
  {
    title: 'Ən yaxın error boundary tutur',
    caption:
      '$RX B:0 slot-unu uğursuz kimi işarələyir və payload-da page-in sətri error-dur. React slot-u brauzerdə render edir, o error-a rast gəlir və yuxarıdakı ən yaxın boundary, error.tsx, ShopError göstərir. <nav> qalır.',
  },
  {
    title: '/nope: not-found boundary',
    caption:
      '/nope-a heç bir qovluq uyğun gəlmir. Next prerender olunmuş /_not-found-u 404 status ilə verir və heç nə log etmir: RootLayout içində NotFound, ağacda heç bir shop faylı yoxdur.',
  },
]

export const legend = ['indi render olunur', 'göndərilib / ekrandadır', 'dinamik, hazır deyil', 'prerender olunub', 'boş', 'error']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          URL-in yolundakı hər qovluq bir <Term>segment-dir</Term> və hər segment xüsusi fayllarını bir sabit yığılmaya
          çevirir: çöldə <Code>layout</Code>, sonra <Code>error</Code> boundary, sonra fallback-i <Code>loading</Code>{' '}
          olan <Code>Suspense</Code>, sonra <Code>not-found</Code> boundary, sonra page və ya növbəti segment.
          Segment-ləri üst-üstə qoy, bütün ağacı alırsan. Layout-un render etdiyi hər şey altındakı hər şeyi bürüyür,
          boundary isə yalnız içindəkini tutur.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="Layout-lar və page-lər">
            Server Component-lərdir. Brauzerdə fiber yox, yalnız nəticələrini qoyurlar; <Code>{'{children}'}</Code>-ları
            bir səviyyə aşağıdır.
          </KeyItem>
          <KeyItem swatch="bg-neutral" name="Boundary-lər">
            Next onları <Code>error.tsx</Code>, <Code>loading.tsx</Code> və <Code>not-found.tsx</Code>-dən qurur. Eyni
            qovluğun layout-unun içində, page-in və alt qovluqların ətrafında dururlar.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Fallback-lər">
            səhnədə content-in qardaşlarıdır: boundary ya birini, ya digərini göstərir. not-found element-i əvvəlcədən
            render olunub ötürülür, ona görə log-u hər request-də çap olunur.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Hər segment-də, çöldən içəri: layout › (template) › error boundary › Suspense(loading) › not-found boundary › page və ya alt segment.',
            'error.tsx öz qovluğundakı layout-un error-larını tutmur. O layout-u əhatə etmək üçün onu bir qovluq yuxarı qoy.',
            'Boundary yalnız altındakını tutur, ona görə ağacda yuxarıdakı ən yaxını qalib gəlir; root boundary-ləri root layout altındakı hər şeyi əhatə edir.',
            'error.tsx client component olmalıdır. layout, page, loading və not-found işarələnməyibsə Server Component-dir.',
            'Layout-lar və page-lər bir-birinin içində çağırılmır, yan-yana render olunur: log sırası yığılma sırası deyil.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Ekranda error, status 200">
            loading.tsx olanda shell və status page bitməmiş gedir. Page sonra throw edəndə brauzer error.tsx göstərir,
            amma response artıq 200 demişdi. İlk flush-dan əvvəlki error-lar yenə 500 verir.
          </Trap>
          <Trap title="Root not-found hər dəfə render olunur">
            Mövcud səhifə üçün request-də <Code>render NotFound</Code> çap olundu. Next fallback element-ini boundary
            üçün əvvəlcədən qurur. not-found.tsx-i yüngül saxla: yavaş fetch-lər olmasın.
          </Trap>
          <Trap title="template.tsx layout ilə error arasındadır">
            Fiber gəzintisi hər layout-un düz içində template slot-u da göstərir (burada boş default). <Code>template.tsx</Code>{' '}
            orada render olunardı və layout-dan fərqli olaraq hər naviqasiyada yenidən mount olunardı.
          </Trap>
          <Trap title="Digest və chunk adları dəyişir">
            <Code>564994416</Code> error digest-i build-ə görədir; production-da brauzer mesajı yox, yalnız digest-i
            görür. Fiber zənciri adların minify olunmadığı <Code>next dev</Code> altında oxunub.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="page.tsx"
            question="Shop page-də notFound(): ekranda nə var?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="notFound() ən yaxın not-found boundary-yə qədər throw edir. Yeganəsi app/not-found.tsx-dən gəlir və RootLayout-un içində, amma ShopLayout-dan kənarda durur, ona görə orada tutmaq shop layout-unu da əvəz edir."
          />
          <Quiz
            filename="layout.tsx"
            question="Layout throw edir, error.tsx yanındadır. Kim tutur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="error.tsx eyni qovluqdakı layout-un özünü yox, children-ını bürüyür. Error root-a qədər qalxır, orada error.tsx yoxdur, ona görə Next daxili error səhifəsini göstərir."
          />
          <Quiz
            filename="layout.tsx"
            question="Hansı render sətri əvvəl çap olunur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Page layout-un içindən çağırılmır: Next hər segment-in component-ini özü başladır və nəticələri bir-birinə taxır. BlogLayout connection()-u gözləyir, ona görə page əvvəl log yazır. Yığılmanı çağırış sırası yox, fayllar həll edir."
          />
        </div>
      </Section>
    </Article>
  )
}
