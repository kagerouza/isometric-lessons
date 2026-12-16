import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Server routes". Technical terms (route, handler, middleware, request, response, body, query,
 * endpoint, socket, cookie…) and code stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'server/ altındakı fayllar endpoint-dir',
    caption:
      'Nuxt-un server-i Nitro server/api fayllarını route-lara çevirir: yol URL-dir, [id] parametrdir, .get və ya .post isə method-u məhdudlaşdırır. Hər fayl bir handler export edir.',
  },
  {
    title: 'Middleware hər request-də işləyir',
    caption:
      'server/middleware-dəki fayl hər route-dan əvvəl, hər request üçün işləyir: API çağırışları, səhifələr, asset-lər. Heç nə qaytarmır, ona görə request öz route-una davam edir.',
  },
  {
    title: 'Request gəlir',
    caption: 'GET /api/users/7 şəbəkə ilə gəlir. Middleware onu əvvəlcə log edir və real socket görür.',
  },
  {
    title: 'Dəyər qaytar, JSON al',
    caption:
      '[id].get route-u uyğun gəlir; getRouterParam 7-ni oxuyur. Handler adi object qaytarır, Nitro isə onu 200 status ilə JSON kimi göndərir: res.json yoxdur, header qoymaq lazım deyil.',
  },
  {
    title: 'createError status-u təyin edir',
    caption:
      'id 0 üçün handler createError throw edir. Nitro onu JSON body-də statusMessage olan 404 response-a çevirir, ona görə client içində error olan 200 yox, real status alır.',
  },
  {
    title: 'POST body-ni oxuyur',
    caption:
      'users.post.ts yalnız POST /api/users-a cavab verir. readBody client-in göndərdiyi JSON-u parse edir; handler yaratdığını qaytarır.',
  },
  {
    title: 'Method route-un hissəsidir',
    caption:
      'GET /api/users heç bir route-a uyğun gəlmir: o yol üçün yeganə fayl .post-dur. Request səhifə router-inə düşür, orada da belə səhifə yoxdur, ona görə 404-dür.',
  },
  {
    title: 'Səhifə request-i də request-dir',
    caption:
      '/-i request etmək eyni middleware-dən keçir: səhifələri eyni Nitro server-i verir. Onu render etmək səhifənin setup-ını server-də işlədir.',
  },
  {
    title: 'Server tərəfli $fetch şəbəkəni ötür',
    caption:
      'Səhifə server-də render olunarkən setup-dakı $fetch /api/users/7-ni çağırır. Nitro handler-i birbaşa çağırır: middleware işləyir, amma socket, HTTP və port yoxdur.',
  },
  {
    title: 'Səhifələr və API üçün bir server',
    caption:
      'Səhifə həmin birbaşa çağırışdan Ana render edir. Səhifələr və API route-ları bir Nitro app-ıdır: eyni middleware, eyni deploy, server-dən öz API-sinə çağırış isə bir funksiya çağırışı qədərdir.',
  },
]

export const legend = ['işdə olan request və ya handler', 'dayanmış route', 'uyğun gəldi və cavab verdi', 'uyğunluq yoxdur, error status', 'iştirak etmir']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Nuxt tətbiqi h3 kitabxanası üzərində qurulmuş öz server-i, <Term>Nitro</Term> ilə gəlir. <Code>server/</Code>
          -dəki fayllar onun route-larına <Code>app/pages</Code>-dəki faylların səhifəyə çevrildiyi kimi çevrilir: yol
          URL-dir. Hər fayl <Code>event</Code> alan və dəyər qaytaran handler export edir. Səhifələr və API route-ları eyni
          prosesdə işləyir, ona görə server-də render olunan səhifə öz API-sini prosesdən çıxmadan çağıra bilər.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Fayl adından yol və method">
            <Code>server/api/users/[id].get.ts</Code> <Code>GET /api/users/:id</Code>-dir; method suffix-i olmadan route
            hər method-a cavab verir.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Middleware">
            <Code>server/middleware/*</Code> hər request-dən əvvəl işləyir, səhifələr də daxil. Davam etsin deyə heç nə
            qaytarma.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Göndərmə, qaytar">
            object qaytar, Nitro JSON göndərir; <Code>createError</Code> throw et, o status-u göndərir.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Proses daxili $fetch">
            server-də <Code>$fetch(&apos;/api/…&apos;)</Code> handler-i birbaşa çağırır: HTTP yoxdur, orijinal
            request-in header-ləri də yoxdur.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Route fayllarına .get, .post, .delete əlavə et ki, hər method düşünülmüş seçim olsun.',
            'Yalnız client-in ehtiyacı olan field-ləri qaytar: SSR zamanı səhifənin fetch etdiyi hər şey HTML-ə düşür.',
            'Client-in görməli olduğu uğursuzluqlar üçün createError({ statusCode, statusMessage }) throw et; qalan error-lar 500 olsun.',
            'Body-ni və query-ni yoxla (zod və ya oxşarı ilə readValidatedBody, getValidatedQuery): readBody və getQuery client-ə güvənir.',
            'Server-də API-yə istifadəçinin cookie-ləri lazımdırsa useFetch və ya useRequestFetch işlət; adi $fetch onları göndərmir.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Server tərəfli $fetch cookie-ni atır">
            Bu checker ilə yoxlanılıb: request-də <Code>user=ana</Code> olanda setup-dakı <Code>$fetch</Code> API-yə
            cookie-siz çatdı, <Code>useRequestFetch()</Code> və <Code>useFetch</Code> isə onu ötürdü. Session-u yoxlayan API
            o zaman heç kim login olmayıbmış kimi cavab verir.
          </Trap>
          <Trap title="Query dəyəri array ola bilər">
            <Code>?q=tea&amp;q=jam</Code> <Code>getQuery(event).q</Code>-nu array edir, olmayan dəyər isə{' '}
            <Code>undefined</Code>-dır. <Code>q.toLowerCase()</Code> çağıran kod gözləmədiyin input-da sınır.
          </Trap>
          <Trap title="API route public endpoint-dir">
            <Code>/api/me</Code> yalnız sənin səhifələrinə yox, server-ə çata bilən hər kəsə cavab verir. Kimin
            soruşduğunu handler-də (və ya middleware-də) yoxla.{' '}
            <LessonLink course="sec" slug="broken-authorization">
              Broken authorization dərsi
            </LessonLink>{' '}
            heç kim yoxlamayanda nə baş verdiyini göstərir.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə real Nuxt 4.7 ilə build olunur (production build) və Node ilə verilir; driver real HTTP request-lər
            göndərir. <Code>server · </Code> sətirləri middleware-dəndir: <Code>network</Code> request-in socket-i olduğu,{' '}
            <Code>in-process</Code> isə Nitro-nun route-u birbaşa çağırdığı deməkdir. Response sətirləri{' '}
            <Code>run.js</Code>-in çap etdiyi status və body-dir (error-lar üçün statusMessage).
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bu profil səhifəsini approve edərdinmi? Yalnız adı göstərir. Password hash HTML-dədirmi?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. useFetch bütün response-u payload-a qoyur ki, brauzer yenidən fetch etməsin, template-in yalnız adı göstərməsi bunu dəyişmir: hash səhifənin source-undadır. API özü də onu hər kəsə verir. Route-dan yalnız name (lazımdırsa email) qaytar."
          />
          <Quiz
            filename="predict.js"
            question="ping.get.ts var. /api/ping-ə POST hansı status-u alır?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation=".get suffix-i route-u GET ilə məhdudlaşdırır. POST heç bir API route-una uyğun gəlmir, səhifə router-inə düşür, səhifə tapmır və 404 alır."
          />
          <Quiz
            filename="predict.js"
            question="getQuery ?q=tea, ?q=tea&q=jam və query olmayanda nə qaytarır?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Təkrarlanan key array olur, olmayan isə undefined-dır (ona görə JSON q-nu buraxır). Query-ni işlətməzdən əvvəl yoxla."
          />
        </div>
      </Section>
    </Article>
  )
}
