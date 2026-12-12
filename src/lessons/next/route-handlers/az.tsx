import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Route Handlers". Technical terms (route handler, route.ts, export, GET, POST,
 * Request, Response, build, prerender, header, body, query string, route table…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Folder-lər URL, export-lar method-dur',
    caption:
      'route.ts faylı öz folder-inin URL-inə cavab verir. Export olunan hər funksiyanın adı HTTP method-dur: üç fayl GET, echo isə yalnız POST export edir. React yox, HTML yox: Response qaytarırsan.',
  },
  {
    title: 'next build: time ƒ-dir',
    caption:
      'time request-dən heç nə oxumur, amma table onu ƒ, yəni tələb olunanda render olunan kimi işarələyir. Next 15-dən bəri GET handler sən istəməsən prerender olunmur.',
  },
  {
    title: 'force-static: GET build-də işləyir',
    caption:
      "dynamic = 'force-static' həmin istəkdir. Build stamp-in GET-ini bir dəfə çağırır (GET /api/stamp log sətri budur), body-ni saxlayır və route-u ○ ilə işarələyir.",
  },
  {
    title: 'hello və echo da ƒ-dir',
    caption:
      'hello hər request-in query string-inə ehtiyac duyur. echo yalnız POST export edir, POST isə heç vaxt prerender olunmur: hər request body-si üçün işləməlidir.',
  },
  {
    title: 'GET /api/time işləyir',
    caption:
      'Server bu request üçün GET-i çağırır və log yazır. Response.json content-type: application/json qoyur; status default olaraq 200-dür.',
  },
  {
    title: 'Yenə: yeni dəyər',
    caption: 'İkinci request GET-i yenə işlədir və yenə log yazır. ƒ handler-in response-unu səndən xəbərsiz heç nə cache etmir.',
  },
  {
    title: 'GET /api/stamp: build-in body-si',
    caption:
      'Log sətri yoxdur: stamp-in GET-i işləmir. Server build-də saxlanan body-ni x-nextjs-cache: HIT ilə qaytarır, ona görə at build-in timestamp-idir, hər iki time response-undan köhnə.',
  },
  {
    title: 'Query string-i oxumaq',
    caption: 'GET /api/hello?name=Ada. Handler standart Request alır; new URL(req.url) ona query string-i verir.',
  },
  {
    title: 'JSON body ilə POST',
    caption:
      'curl -X POST {"n":1} ilə. await req.json() body-ni parse edir, server log onu göstərir, Response.json-un ikinci arqumenti isə status 201 qoyur.',
  },
  {
    title: 'GET /api/echo: 405',
    caption: 'echo-nun GET export-u yoxdur. Next özü 405 Method Not Allowed cavab verir; sənin kodundan heç nə işləmir.',
  },
  {
    title: 'OPTIONS pulsuz gəlir',
    caption:
      'OPTIONS export-u olmasa, Next 204 cavab verir və faylın export etdiyi method-ları allow header-ində sadalayır.',
  },
  {
    title: 'İki növ handler',
    caption:
      '○ o deməkdir ki, GET build-də bir dəfə işləyib və body-si fayldır. ƒ funksiyanın hər request-də işlədiyi deməkdir. Next 16-da handler sən istəməsən ƒ-dir.',
  },
]

export const legend = ['indi işləyir', 'static (○), build-də saxlanıb', 'dynamic (ƒ) / request', 'response göndərilib', 'handler yoxdur']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Code>route.ts</Code> faylı App Router-in içində adi HTTP endpoint-dir: folder URL-dir, export olunan hər
          funksiya method-dur, standart <Code>Request</Code> alır və <Code>Response</Code> qaytarır. Next-ə aid yeganə
          sual funksiyanın nə vaxt işləməsidir: hər request-də (<Code>ƒ</Code>), yoxsa build-də bir dəfə, body fayl kimi
          saxlanaraq (<Code>○</Code>).
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="ƒ (Dynamic)">
            Next 16-da hər handler üçün default. Funksiya hər request üçün işləyir və log yazır.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="○ (Static)">
            <Code>dynamic = &apos;force-static&apos;</Code> ilə istədiyin GET. O <Code>next build</Code>-də bir dəfə
            işləyir; request-lər saxlanmış body-ni <Code>x-nextjs-cache: HIT</Code> ilə alır.
          </KeyItem>
          <KeyItem swatch="border-2 border-webapi bg-transparent" name="Method üçün export yoxdur">
            Next heç nə çağırmadan <Code>405</Code> cavab verir, <Code>OPTIONS</Code>-a isə export etdiyin method-ların
            siyahısı ilə cavab verir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Faylın folder-i URL-dir; GET, POST, PUT, PATCH, DELETE, HEAD və OPTIONS export adlarıdır.',
            'Handler-lər Web Request alır və Web Response qaytarır. Response.json content-type qoyur və ikinci arqument kimi { status } qəbul edir.',
            'Next 16-da GET handler request-dən heç nə oxumasa belə default olaraq ƒ-dir.',
            <>
              <Code>export const dynamic = &apos;force-static&apos;</Code> GET-i build-də işlədir və saxlanmış body-ni{' '}
              <Code>cache-control: s-maxage=31536000</Code> ilə verir.
            </>,
            'POST və digər dəyişdirən method-lar həmişə hər request-də işləyir.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="force-static request-i silir">
            Build-də real request yoxdur, ona görə query string boşdur. URL-ə nə yazsalar da, hər ziyarətçi həmin
            işləmənin çıxardığı body-ni alır.
          </Trap>
          <Trap title="route.ts və page.tsx bir folder-i paylaşa bilməz">
            Hər ikisi eyni URL-ə cavab verərdi və build{' '}
            <Code>Conflicting route and page at /x: route at /x/route and page at /x/page</Code> ilə dayanır. API
            endpoint-lərini öz segment-inə qoy, məsələn <Code>app/api/…</Code>.
          </Trap>
          <Trap title="cacheComponents default-u dəyişir">
            next.config-də <Code>cacheComponents: true</Code> olanda build hər GET-i prerender etməyə çalışır: bizim
            yoxlamada sabit dəyər qaytaran handler <Code>○</Code> oldu, <Code>new Date()</Code> çağıran və ya query-ni
            oxuyan isə <Code>ƒ</Code> qaldı.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="force-static, sonra ?name=Ada ilə request. Body nədir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Build GET-i query string olmadan bir dəfə çağırdı, ona görə name null idi. Server hər request üçün həmin saxlanmış body-ni təkrar verir."
            filename="route.ts"
          />
          <Quiz
            question="Fayl yalnız GET export edir. POST nə alır?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Next method adında export axtarır. POST yoxdur, ona görə özü 405 cavab verir və sənin GET-in heç işləmir."
            filename="route.ts"
          />
          <Quiz
            question="Sabit dəyər qaytaran GET. Route table-da ○, yoxsa ƒ?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Default config ilə Next 16 sən istəməsən GET handler-ləri prerender etmir, ona görə o tələb olunanda işləyir. cacheComponents: true ilə eyni handler bizim testdə ○ kimi build olundu."
            filename="route.ts"
          />
        </div>
      </Section>
    </Article>
  )
}
