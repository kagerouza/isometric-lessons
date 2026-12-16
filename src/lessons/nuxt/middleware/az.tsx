import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Middleware". Technical terms (middleware, route, request, redirect, cookie, navigation,
 * server, API…) and code stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Server middleware hər request-də işləyir',
    caption:
      'server/middleware-dəki fayl Nitro-da hər şeydən əvvəl, hər request üçün işləyir. GET /account cookie-siz gəlir: nitro /account log edir və onu buraxır.',
  },
  {
    title: '.global route middleware hər route-da işləyir',
    caption:
      'Route middleware səhifə render olunmazdan əvvəl işləyir. .global suffix-i onu hər naviqasiyada, server-dəki birincisi də daxil, işlədir.',
  },
  {
    title: 'Adlı middleware səhifə istəyən yerdə işləyir',
    caption:
      'auth.ts-in suffix-i yoxdur, ona görə yalnız onu definePageMeta-da sadalayan səhifələrdə işləyir. account.vue sadalayır, ona görə növbəti auth işləyir.',
  },
  {
    title: 'Cookie yoxdur: navigateTo',
    caption:
      "useCookie server-də request-in cookie-sini oxuyur. Cookie yoxdur, ona görə auth navigateTo('/login') qaytarır. Səhifənin özü heç vaxt render olunmur.",
  },
  {
    title: 'Server-də redirect 302-dir',
    caption:
      'Router /login-i resolve edir (global middleware onun üçün işləyir), sonra Nuxt 302 və Location: /login ilə cavab verir. Brauzer onun üçün yeni request edir.',
  },
  {
    title: 'Cookie ilə səhifə render olunur',
    caption:
      'user=ana ilə eyni request: server middleware, global, sonra auth heç nə qaytarmır, ona görə naviqasiya davam edir. Status 200.',
  },
  {
    title: 'API route-lar route middleware-i keçir',
    caption:
      'GET /api/ping yalnız nitro /api/ping log edir. Route middleware səhifələri qoruyur, server route-ları yox: API-a öz yoxlaması lazımdır, server middleware-də və ya handler-də.',
  },
  {
    title: 'Real brauzer: global iki dəfə işləyir',
    caption:
      'Edge /login-i açır. Server səhifə üçün nitro və global işlədir, sonra /favicon.ico üçün yenə nitro. Hydration global middleware-i bir daha, brauzerdə işlədir.',
  },
  {
    title: 'Brauzerdə naviqasiya: server-siz',
    caption:
      '/account linkinə klik brauzerdə naviqasiya edir. Global və auth orada işləyir: request yoxdur, nitro sətri yoxdur. Burada da cookie təyin olunmayıb.',
  },
  {
    title: 'Artıq olduğu yerə redirect',
    caption:
      'auth brauzerin artıq olduğu /login səhifəsinə redirect edir, ona görə router middleware-i yenidən işlətmədən yerində qalır. Brauzer /login-dədir.',
  },
]

export const legend = ['indi işləyir', 'sakit durur', 'buraxıldı, render olundu', 'redirect olundu və ya rədd edildi', 'keçildi']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Nuxt-da bir-birinə bənzəyən, amma fərqli yerlərdə işləyən iki növ middleware var. <Term>Server middleware</Term>{' '}
          (<Code>server/middleware</Code>) Nitro-da hər HTTP request üçün işləyir: səhifələr, API route-lar, hətta{' '}
          <Code>/favicon.ico</Code>. <Term>Route middleware</Term> (<Code>app/middleware</Code>) Vue router-də səhifə
          render olunmazdan əvvəl işləyir: ilk yüklənmədə server-də, ondan sonrakı hər naviqasiyada brauzerdə. O, API
          request-lərini heç vaxt görmür.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="server/middleware/*.ts">
            hər request, Nitro-da. Buraxmaq üçün heç nə qaytarma.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="app/middleware/x.global.ts">
            hər route, səhifənin öz middleware-indən əvvəl, server-də və brauzerdə.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="app/middleware/x.ts">
            yalnız onu <Code>{"definePageMeta({ middleware: 'x' })"}</Code>-də adlandıran səhifələrdə.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="navigateTo / abortNavigation">
            route middleware-dən qaytarılır: redirect (server-də 302) və ya error ilə dayandır (server-də onun status-u).
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Route middleware-dən navigateTo(…) və ya abortNavigation(…) qaytar; davam etmək üçün heç nə qaytarma.',
            "Global redirect öz hədəfini keçməlidir: if (to.path === '/login') return.",
            'API route-ları server-də qoru (server middleware və ya handler); route middleware yalnız səhifələri qoruyur.',
            'Server middleware-i ucuz saxla: o, asset-lər və API çağırışları daxil, hər request üçün işləyir.',
            'Route middleware-in brauzerdə də işlədiyini unutma: cookie-ləri request-dən yox, useCookie ilə oxu.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Server-də redirect loop">
            Hər kəsi, artıq <Code>/login</Code>-də olanlar da daxil, <Code>/login</Code>-ə göndərən global middleware
            təkcə brauzeri sıçratmır: server redirect-i eyni request-in içində resolve edir və middleware-i yenidən, sonsuz
            işlədir. Demo-nun limiti olmadan server prosesinin yaddaşı təxminən 30 saniyədən sonra bitdi.
          </Trap>
          <Trap title="Qorunan səhifə, açıq API">
            <Code>/admin</Code>-i route middleware arxasında gizlətmək <Code>/api/admin/users</Code> üçün heç nə etmir.
            API-ı hər kəs birbaşa çağıra bilər; user-i handler-də də yoxla.
          </Trap>
          <Trap title="Client tərəfi məsləhətdir">
            İlk yüklənmədən sonra route middleware brauzerdə, kodu ziyarətçinin idarə etdiyi yerdə işləyir. O, nəyin
            göstəriləcəyini həll edir; hansı data-nın veriləcəyini server həll edir.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə real Nuxt 4.7 ilə build olunur (production build), Node server-i ilə verilir və headless Edge-də açılır.{' '}
            <Code>server · </Code> sətirləri Nitro prosesindən (ilk yüklənmədə hər iki növ middleware),{' '}
            <Code>browser · </Code> sətirləri Edge-dən gəlir. Qalan sətirlər driver olan <Code>run.js</Code>-dən gəlir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bu PR-ı approve edərdinmi? Cookie-siz / üçün request-də nə olur?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. Middleware /login-i də /login-ə redirect edir. Server-də Nuxt redirect-i eyni request-in içində resolve edir və middleware-i /login üçün təkrar-təkrar işlədir: onu yalnız demo-nun limiti dayandırır. Onsuz request heç vaxt bitmir. Hədəfi keç: if (to.path === '/login') return."
          />
          <Quiz
            filename="predict.js"
            question="Admin role-u olmayan user /admin request edir. Hansı status qayıdır və səhifənin setup-ı işləyirmi?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="403. Error ilə abortNavigation naviqasiyanı səhifə yaradılmazdan əvvəl dayandırır, ona görə setup heç vaxt log etmir, server-də isə cavab error-un status-unu alır."
          />
          <Quiz
            filename="predict.js"
            question="/ üçün bir request. Server middleware neçə dəfə işləyir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="İki dəfə. Səhifə request-i onu işlədir, server render zamanı useFetch('/api/menu') da Nitro-ya request-dir (eyni prosesdə idarə olunur, amma eyni middleware-dən keçir). Middleware-in etdiyi hər şeydə bunu nəzərə al: logging, rate limit, auth yoxlamaları."
          />
        </div>
      </Section>
    </Article>
  )
}
