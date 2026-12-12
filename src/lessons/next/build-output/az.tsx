import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Build output and env variables". Technical terms (build, route table, env,
 * chunk, bundle, client component, server component, prerender, request, hydration, standalone…) stay
 * in English.
 */

export const steps: StepCopy = [
  {
    title: 'Build environment-ində iki dəyər',
    caption:
      'next build işləyəndə hər iki dəyişən qoyulub. Birinin adı NEXT_PUBLIC_ ilə başlayır, o birininki yox. Dəyərin hara düşə biləcəyini bu prefix həll edir.',
  },
  {
    title: 'Statik səhifələr build-in içində render olur',
    caption:
      'Home request-ə aid heç nə işlətmir, ona görə build onu render edir və key-in uzunluğunu log edir: SECRET kimsə gələndə yox, indi, build vaxtı oxunur.',
  },
  {
    title: 'Table-ı oxu: ○',
    caption:
      '○ (Static) HTML-in build-dən sonra .next-də olduğu deməkdir. / və daxili /_not-found server-in olduğu kimi göndərə biləcəyi fayllardır.',
  },
  {
    title: 'ƒ: tələb olunanda render',
    caption:
      'await connection() Next-ə bu səhifənin real request-ə ehtiyacı olduğunu deyir, ona görə /dash ƒ (Dynamic)-dir: build-də HTML yox, hər ziyarətdə bir render.',
  },
  {
    title: '● və legend',
    caption:
      '● (SSG) generateStaticParams-dan gələn path-ləri işarələyir. Legend yalnız bu build-in işlətdiyi simvolları sadalayır. Next 16.5 Size və ya First Load JS sütunu çap etmir.',
  },
  {
    title: 'NEXT_PUBLIC_ chunk-a yapışdırılır',
    caption:
      'ApiUrl client component-dir, ona görə .next/static-də chunk kimi göndərilir. Bundler process.env.NEXT_PUBLIC_API_URL-i string-in özü ilə əvəz edib: chunk-da "https://build.example" var.',
  },
  {
    title: 'SECRET .next-də heç yerdə yoxdur',
    caption:
      'Server component kodu heç vaxt chunk kimi göndərilmir, Home isə yalnız key-in uzunluğunu log etdi. grep secret-i .next altında heç bir faylda, server output-da belə tapmır.',
  },
  {
    title: 'Yeni dəyərlərlə next start',
    caption: 'Eyni .next folder-i, yeni environment: NEXT_PUBLIC_API_URL=https://start.example və SECRET=start-secret.',
  },
  {
    title: 'GET /: build-in dəyəri',
    caption:
      '/ build-dən gələn HTML-dir, x-nextjs-cache: HIT ilə verilir. Hələ də build.example deyir və brauzerin onu hydrate etmək üçün yüklədiyi chunk da eynisini deyir.',
  },
  {
    title: 'GET /dash: SECRET indi oxunur',
    caption:
      '/dash hər request-də render olur, ona görə process.env.SECRET işləyən server-dən oxunur: start-secret. Server env yalnız request vaxtı işləyən kodda runtime dəyəridir.',
  },
  {
    title: 'NEXT_PUBLIC_ server kodunda da sabitdir',
    caption:
      'Eyni request https://build.example log etdi. NEXT_PUBLIC_ dəyərləri build-də hər bundle-da, server kodu da daxil, əvəz olunur: onları dəyişmək yeni build tələb edir.',
  },
  {
    title: "output: 'standalone'",
    caption:
      'Bu next.config seçimi ilə build həm də server.js və yalnız trace etdiyi node_modules-u yazır. .next/static və public-i kopyalamır: onu çılpaq işlətsən, hər chunk 404-dür.',
  },
]

export const legend = ['indi render olur', 'prerender (○ ●)', 'brauzerə göndərilir', 'yalnız server / hər request', 'boş', 'tapılmadı']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Çox şeyin həll olunduğu an <Code>next build</Code>-dir. O bacardığı hər səhifəni render edir və kodunu hər{' '}
          <Code>process.env.NEXT_PUBLIC_…</Code> öz dəyəri ilə əvəz olunmuş bundle-lara compile edir. Route table onun
          hesabatıdır. <Code>next start</Code> yalnız build-in <Code>.next</Code>-də qoyduğunu verir və environment-i
          yalnız hələ hər request-də işləyən kod üçün yenidən oxuyur.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="○ və ●">
            build-dən sonra mövcud olan HTML. Bu səhifələr environment-dən nə oxuyursa, build zamanı oxuyur.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="ƒ">
            hər request-də işləyən server tərəfindən render olunur, ona görə oradakı <Code>process.env.SECRET</Code>{' '}
            <Code>next start</Code>-a verilən dəyərdir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="NEXT_PUBLIC_">
            bundle-lara string literal kimi yapışdırılır, həm client, həm server. O dizayn etibarilə public-dir və
            növbəti build-ə qədər dondurulub.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            '○ (Static): statik məzmun kimi prerender olunub. ● (SSG): generateStaticParams-dan prerender olunub. ƒ (Dynamic): tələb olunanda render olunur.',
            'Legend yalnız build-in işlətdiyi simvolları sadalayır. Next 16.5 Size və ya First Load JS sütunu çap etmir.',
            'cacheComponents: true ilə table ◐ (Partial Prerender) da göstərə bilər: dinamik hissələri hər request-də stream olunan statik shell.',
            'NEXT_PUBLIC_ dəyərləri build-də hər bundle-a inline olunur. Onları next start-da dəyişmək heç nəyi dəyişmir.',
            'Digər env dəyişənləri kodun işlədiyi yerdə oxunur: statik səhifələr üçün build zamanı, dinamiklər üçün hər request-də. Client bundle-lar onları heç vaxt almır.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Statik səhifənin render etdiyi secret HTML-dədir">
            Yalnız server o deməkdir ki, kodu brauzerə getmir; nəticəsini göndərməyinə mane olmur. ○ səhifə{' '}
            <Code>process.env.SECRET</Code>-i render edirsə, dəyər build dəyəri kimi dondurulmuş halda prerender olunmuş
            HTML-dədir.
          </Trap>
          <Trap title="Client component-də prefix-siz dəyişən">
            Server render onu görür, brauzer bundle-ı görmür, ona görə HTML və hydrate olunmuş component razılaşmır. Bu
            səssiz <Code>undefined</Code> yox, hydration error-dur.
          </Trap>
          <Trap title="standalone statik faylları daxil etmir">
            <Code>.next/standalone</Code>-da <Code>server.js</Code> və trace olunmuş <Code>node_modules</Code> var, amma{' '}
            <Code>.next/static</Code> və <Code>public</Code> yoxdur: onları yanına kopyala və ya CDN-dən ver. Workspace
            içində yerləşən test app-imizdə <Code>server.js</Code> bir folder dərində idi (console-da{' '}
            <Code>&lt;app&gt;</Code>), app-in tracing root-dan aşağıdakı path-ində.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="SECRET=one ilə build, SECRET=two ilə start. HTML-də nə var?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Səhifə request-ə aid heç nə işlətmir, ona görə ○-dir: build zamanı bir dəfə SECRET=one ilə render olunub. next start həmin faylı göndərir; yeni dəyər heç oxunmur. Secret indi public HTML-dədir."
            filename="page.tsx"
          />
          <Quiz
            question="Dinamik səhifə, A ilə build, B ilə start. Nə göstərir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Səhifə hər request-də render olur, amma component-in kodu process.env.NEXT_PUBLIC_URL yerinə literal 'A' ilə compile olunub. Runtime-da oxunacaq dəyişən qalmayıb."
            filename="page.tsx"
          />
          <Quiz
            question="Client component prefix-siz dəyişən oxuyur. curl və brauzer nə göstərir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Prerender process.env.API_URL-in olduğu server-də işlədi, ona görə HTML-də URL var. Brauzer chunk-ı onsuz process.env oxuyur, undefined alır, React text uyğunsuzluğunu bildirir və client versiyasını render edir."
            filename="page.tsx"
          />
        </div>
      </Section>
    </Article>
  )
}
