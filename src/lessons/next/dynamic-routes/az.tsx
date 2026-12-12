import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Dynamic routes and generateStaticParams". Technical terms (route, slug, params,
 * Promise, build, render, cache, prerender, request, header, route table…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Bir fayl, istənilən slug',
    caption:
      '[slug] folder adı bir page-i /posts/hello, /posts/world və /posts/anything üçün cavab verən edir. Build-dən əvvəl Next pattern-i bilir, amma bir dənə də real URL bilmir.',
  },
  {
    title: 'Build params istəyir',
    caption:
      'next build page data toplayarkən generateStaticParams-ı bir dəfə çağırır. Qaytardığı hər obyekt prerender olunacaq bir URL-dir: burada iki dənə.',
  },
  {
    title: 'Build vaxtı iki render',
    caption:
      'Post hər obyekt üçün bir dəfə, next build-in içində işləyir. Hər iki səhifə hələ heç kim istəməmiş .next-də HTML və RSC payload olur.',
  },
  {
    title: 'params Promise-dir',
    caption:
      'Next 15-dən bəri params Promise kimi gəlir. slug-ı oxumazdan əvvəl onu await et. params.slug-ı birbaşa oxusan, error olmadan undefined alırsan.',
  },
  {
    title: 'Route table',
    caption:
      'Hər prerender olunmuş path ● (SSG) alır. /posts/[slug] sətrinin simvolu yoxdur: o yalnız path-ləri pattern altında qruplaşdırır. Next 16.5 ölçü və ya First Load JS sütunu çap etmir.',
  },
  {
    title: 'GET /posts/hello: cache hit',
    caption:
      'next start build-in yazdığı HTML-i verir. Header x-nextjs-cache: HIT deyir və server log boş qalır: Post işləmir.',
  },
  {
    title: 'GET /posts/third: siyahıda yoxdur',
    caption:
      'dynamicParams default olaraq true-dur, ona görə naməlum slug 404 deyil. Post bu request-də render olur (render third) və response MISS deyir.',
  },
  {
    title: 'third rəfə qoşulur',
    caption:
      'Nəticə build səhifəsi kimi, .next/server/route-cache altında fayllar olaraq saxlanır. Bundan sonra /posts/third-ün /posts/hello-dan fərqi yoxdur.',
  },
  {
    title: 'İkinci request: HIT',
    caption: 'Yenə eyni URL: x-nextjs-cache: HIT və render sətri yoxdur. Render-in pulunu yalnız ilk ziyarətçi ödədi.',
  },
  {
    title: 'Restart-dan sağ çıxır',
    caption:
      'next start-ı dayandır və yenidən işə sal: /posts/third yenə render etmədən HIT cavab verir, çünki entry diskdədir. Yeni next build rəfi sıfırdan başladır.',
  },
  {
    title: 'dynamicParams = false',
    caption:
      'Export-u əlavə et və yenidən build et. Build log və route table tam eyni çıxır: flag build-də heç nəyi dəyişmir, yalnız siyahıda olmayan slug-ın sonra nə alacağını.',
  },
  {
    title: 'GET /posts/third: 404',
    caption:
      'İndi siyahı bütün çoxluqdur. Post third üçün heç vaxt işləmir, render sətri yoxdur: Next not-found səhifəsi və no-store Cache-Control ilə 404 qaytarır.',
  },
]

export const legend = ['indi render olur', 'prerender / cache-də', 'brauzerə göndərilib', 'request / siyahıda yox', '404']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Code>[slug]</Code> folder-i səhifə yox, pattern-dir. <Code>generateStaticParams</Code> onu{' '}
          <Code>next build</Code>-in əvvəlcədən render etdiyi real URL siyahısına çevirir. Qalan hər şey bir flag-dən,{' '}
          <Code>dynamicParams</Code>-dan asılıdır: ya siyahıda olmayan slug ilk request-də render olub cache-ə qoşulur,
          ya da 404-dür.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Build-də siyahıda">
            <Code>next build</Code> render edir, route table-da <Code>●</Code> ilə işarələnir,{' '}
            <Code>x-nextjs-cache: HIT</Code> ilə render olmadan verilir.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Siyahıda yox, dynamicParams true">
            ilk request onu render edir (<Code>MISS</Code>), nəticə saxlanır, sonrakı hər request <Code>HIT</Code>-dir.
          </KeyItem>
          <KeyItem swatch="border-2 border-webapi bg-transparent" name="Siyahıda yox, dynamicParams false">
            page component heç işləmir; response 404 status-lu not-found səhifəsidir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'generateStaticParams hər build-də bir dəfə işləyir. Qaytardığı hər obyekt Post-un build vaxtı render etdiyi bir path-dir.',
            'Siyahıdakı path route table-da ● (SSG) alır. Onların üstündəki [slug] sətrinin öz simvolu yoxdur.',
            'dynamicParams default olaraq true-dur: siyahıda olmayan slug ilk request-də render olur, sonra cache-dən verilir.',
            'dynamicParams = false siyahını tam edir: qalan hər şey 404-dür və page onun üçün heç işləmir.',
            <>
              <Code>params</Code> Promise-dir: <Code>const {'{ slug }'} = await params</Code>.
            </>,
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Sinxron params error yox, undefined verir">
            Adi obyekt kimi type olunanda <Code>params.slug</Code> Promise-in property-sini oxuyur. Bizim 16.5.1
            build-də type check keçdi, log <Code>render undefined</Code> dedi və səhifə arxasında heç nə olmayan{' '}
            <Code>Post: </Code> kimi prerender olundu.
          </Trap>
          <Trap title="Request-də yaranan səhifələr növbəti build-ə qədər qalır">
            Request-də render olunan slug <Code>.next/server/route-cache</Code> altına yazılır və <Code>next start</Code>-ın
            restart-ından sağ çıxır. Datası dəyişsə, onu revalidate et; yoxsa ilk render olunduğu kimi qalır.
          </Trap>
          <Trap title="dynamicParams route table-da görünmür">
            Build log və route table <Code>dynamicParams = false</Code> ilə də, onsuz da eyni idi. Onları yalnız
            siyahıda olmayan slug üçün request ayırd edir. <Code>cacheComponents: true</Code> ilə table forma dəyişir:
            siyahıdakı path-lər <Code>○</Code>, pattern-in özü isə <Code>◐</Code> kimi görünür.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="Yalnız 'a' siyahıdadır. Server hansı render sətirlərini çap edir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="/posts/a-nı next build render edib, ona görə server onu sadəcə verir. /posts/b ilk request-də render olub cache-ə düşür; ikinci request HIT-dir və render etmir."
            filename="page.tsx"
          />
          <Quiz
            question="dynamicParams false-dur. GET /posts/b nə qaytarır?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="dynamicParams false olanda yalnız generateStaticParams-dan gələn slug-lar keçərlidir. Next qalan hər şeyə Post-u çağırmadan not-found səhifəsi ilə cavab verir."
            filename="page.tsx"
          />
          <Quiz
            question="params adi obyekt kimi type olunub. Build nə çap edir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Next 15 və sonrasında params Promise-dir. Promise-in slug property-si yoxdur, ona görə oxumaq undefined verir və build heç bir error olmadan boş başlıq prerender edir."
            filename="page.tsx"
          />
        </div>
      </Section>
    </Article>
  )
}
