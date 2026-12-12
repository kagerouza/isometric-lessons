import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Partial prerendering". Technical terms (Cache Components, prerender, shell, hole,
 * Suspense, fallback, build, request, render, resume, cache, stream…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Cache Components-i yandır',
    caption:
      'cacheComponents: true keçən dərsin qaydalarını dəyişir. Route artıq ya tam static, ya tam dynamic deyil: səhifənin hər hissəsi özü qərar verir.',
  },
  {
    title: 'Build Product-u render edir',
    caption: 'next build səhifəni əvvəlki kimi ziyarətçisiz render edir. Product sadə component-dir, ona görə işləyir və build output-una log yazır.',
  },
  {
    title: "'use cache': bir dəfə hesablanır, saxlanır",
    caption: "Price 'use cache' ilə işarələnib. O build vaxtı işləyir, nəticəsi cache-ə düşür və beləcə static nəticənin hissəsinə çevrilir.",
  },
  {
    title: 'Suspense içində cookies(): hole',
    caption:
      'Cart cookies()-i await edir. Build vaxtı cookie yoxdur. Next bütün route-u yıxmaq əvəzinə yalnız bu boundary-ni təxirə salır və fallback-ını saxlayır.',
  },
  {
    title: 'İkinci keçid, Price cache-dən',
    caption:
      'Product yenə log yazır: build səhifəni iki dəfə render edir. Price yazmır: ikinci keçid onun cache-dəki nəticəsini oxuyur, ona görə "Price computed" bir dəfə görünür.',
  },
  {
    title: 'Shell saxlanır',
    caption:
      'Nəticə diskə product.html kimi yazılır: başlıq, qiymət və <template id="B:0"> içində fallback. Hole boşluq deyil, işarədir.',
  },
  {
    title: '◐ Partial Prerender',
    caption:
      'Route cədvəlində üçüncü simvol çıxır. Revalidate 15m və Expire 1y Price-ın default cache life-ından gəlir: shell-in nə qədər təkrar istifadə oluna biləcəyi.',
  },
  {
    title: 'GET /product: əvvəl shell gedir',
    caption:
      'cart=3 ilə request gəlir. Next prerender olunmuş shell-i birbaşa diskdən göndərir. x-nextjs-postponed: 1 deyir ki, eyni response-da hələ hole gələcək.',
  },
  {
    title: 'Render davam edir',
    caption:
      'Eyni vaxtda server təxirə salınmış render-i davam etdirir (resume). Product yenə işləyir (log-u hər request-də çıxır), amma Price cache hit-dir: "Price computed" yoxdur.',
  },
  {
    title: '~1 s: hole stream olunur',
    caption:
      'Cart real cookie-ni oxuyur, bir saniyəsini gözləyir və render olunur. Onun HTML-i gizli div və $RC kimi gəlir, PPR-siz streaming ilə eynən.',
  },
  {
    title: 'Brauzer cart-ı göstərir',
    caption:
      'Fallback "Cart: 3 items" ilə əvəz olunur. Response bütövlükdə private və no-store-dur, çünki bu ziyarətçinin cookie-sini daşıyır.',
  },
  {
    title: 'Müqayisə: bir route-da static və dynamic',
    caption:
      'Cache Components olmadan cookies() çağırışı bütün route-u ƒ edirdi. Burada yalnız Cart ətrafındakı Suspense boundary hər request-dədir; başlıq və qiymət build nəticəsidir.',
  },
  {
    title: 'Variant: Suspense yoxdur, build yoxdur',
    caption:
      '<Cart />-u Suspense boundary-dən çıxar və yenidən build et. Hole qoymağa yer olmayanda Next cookies()-də bloklanacaq səhifəni buraxmır: build fail olur.',
  },
]

export const legend = ['indi render olunur', 'prerender olunub / cache-də', 'hole: hər request', 'brauzerə göndərildi', 'boş / fallback', 'build error']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Code>cacheComponents: true</Code> ilə build bir hissəsi request istədiyi üçün route-dan imtina etmir.
          Bacardığı qədər render edir, child-ları request datası istəyən hər Suspense boundary-də dayanır və nəticəni
          işarələnmiş hole-larla <Term>shell</Term> kimi saxlayır. Request vaxtı Next həmin shell-i dərhal diskdən
          göndərir və render-i yalnız hole-lar üçün davam etdirib onları eyni response-a stream edir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Static və cache olunmuş hissələr">
            sadə component-lər və <Code>{"'use cache'"}</Code> funksiyaları build vaxtı render olunub shell-ə düşür. Cache
            olunmuş funksiyanın nəticəsi sonrakı render-lərdə yenidən işləmək əvəzinə təkrar istifadə olunur.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Hole-lar">
            child-ları <Code>cookies()</Code>, <Code>headers()</Code>, <Code>connection()</Code> çağıran və ya{' '}
            <Code>searchParams</Code>-ı await edən Suspense boundary. Fallback shell-ə gedir; məzmun hər request-də render
            olunur.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Bir response">
            əvvəl shell (<Code>x-nextjs-prerender: 1</Code>, <Code>x-nextjs-postponed: 1</Code>), sonra hər hole gizli div
            və <Code>$RC</Code> kimi, adi streaming ilə eyni mexanizm.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            "Request datası və cache olunmamış iş (fetch, database çağırışı, hətta setTimeout) Suspense boundary-nin içində və ya 'use cache' arxasında olmalıdır.",
            'Heç biri doğru deyilsə, build route-u səssizcə dynamic etmək əvəzinə fail olur.',
            "Hole-u olan route ◐ Partial Prerender-dir. Hole-u olmayan ○-dur, Revalidate və Expire cache olunmuş hissələrindən gəlir.",
            'Hər render-də dəyişən dəyərlər, məsələn new Date(), də sayılır: onları cache et və ya hole-a köçür.',
            'Page component resume üçün request vaxtı yenidən işləyir; içindəki cache olunmuş funksiyalar işləmir.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Error elə feature-dır">
            Boundary olmadan <Code>cookies()</Code> əvvəllər bütün route-u səssizcə dynamic edirdi. Cache Components
            altında build "Next.js encountered uncached or runtime data during prerendering" ilə dayanır və üç düzəliş
            təklif edir: Suspense-ə bürü, cache et və ya <Code>export const instant = false</Code> ilə imtina et (route
            onda ƒ kimi build olunur).
          </Trap>
          <Trap title="Log-lar düşündüyündən tez-tez işləyir">
            Build Product-u iki dəfə render etdi, hər request isə resume üçün onu yenidən render edir. Page component-dəki
            side effect-lər ◐ route-da da hər request-də işləyir; yalnız <Code>{"'use cache'"}</Code> funksiyası bir
            çağırışda qaldı.
          </Trap>
          <Trap title="16.5-də config xəbərdarlığı">
            Təkcə <Code>cacheComponents</Code>-i yandırmaq <Code>partialPrefetching</Code>-i də <Code>true</Code> və ya{' '}
            <Code>false</Code> etməyini istəyən warning çap edir. O, burada göstərilən server davranışına yox, client
            prefetch-ə aiddir, ona görə konsol onu göstərmir.
          </Trap>
          <Trap title="Konsol nəyi göstərir">
            Build və server sətirləri verbatim-dir. HTML chunk-ları qısaldılıb (script teqləri çıxarılıb), gəliş vaxtları
            yuvarlaqlaşdırılıb: isti server-də ~0 s təxminən 50 ms idi. Son addım variant-ın ayrıca build-idir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="page.tsx"
            question="Yalnız cache olunmuş component, request datası yoxdur. Route cədvəli nə çap edir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Hər şey build vaxtı render olunur və hole yoxdur, ona görə route adi ○ Static-dir. Revalidate və Expire sütunları cache olunmuş Price-dan gəlir."
          />
          <Quiz
            filename="page.tsx"
            question="Eyni səhifə 'use cache' olmadan. Build-də nə olur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Cache olunmamış await (burada timer, real kodda fetch və ya query) shell-i bloklamamalı data sayılır. O nə cache olunub, nə Suspense içindədir, ona görə build fail olur."
          />
          <Quiz
            filename="page.tsx"
            question="Heç await yoxdur, sadəcə indiki vaxt. Build olunur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Default rejimdə bu səhifə build vaxtı dondurulmuş ○ olardı. Cache Components imtina edir: hər render-də fərqli olan dəyər cache olunmalı və ya Suspense içində hər request-də render olunmalıdır."
          />
        </div>
      </Section>
    </Article>
  )
}
