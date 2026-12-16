import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Route caching". Technical terms (cache, cache key, route rule, request, render, cookie, header,
 * handler, entry, maxAge, varies…) and code stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Rule caching-i route-a görə açır',
    caption:
      'nuxt.config.ts-dəki routeRules hər path-a öz davranışını verir. cache: { maxAge: 60 } Nitro-ya render olunmuş response-u 60 saniyə saxlamağı və o müddətdə hər request-ə verməyi deyir.',
  },
  {
    title: 'Hər ziyarətçi öz cookie-sini göndərir',
    caption:
      'Driver üç istifadəçini oynayır: hər request login olmuş brauzer kimi Cookie header-i daşıyır, user=ana, user=ben, user=cem.',
  },
  {
    title: 'İlk request render edir, qalanları kopyadır',
    caption:
      'render price üç ziyarətçi üçün bir dəfə çap olunur. Ana-nın request-i səhifəni render edib cache-i doldurdu; Ben və Cem saxlanmış HTML-i Vue heç işləmədən aldı.',
  },
  {
    title: 'Public səhifə üçün bu düzgündür',
    caption:
      'Qiymət hamı üçün eynidir, ona görə bir render-in çox ziyarətçiyə xidmət etməsi elə məqsəddir: daha az iş, daha sürətli response, eyni cavab.',
  },
  {
    title: 'Account səhifəsi cookie-ni oxuyur',
    caption:
      "account.vue useCookie('user')-in adını çəkdiyi şəxsi salamlayır. O request-dən asılıdır, ona görə eyni rule indi başqa şey deməkdir.",
  },
  {
    title: 'Cache-lənmiş render cookie-ni heç görmür',
    caption:
      'render account for undefined: Nitro cache-lənmiş handler-ə request-in yalnız varies-də sadalanan header-ləri saxlayan kopyasını verir. Cookie sadalanmayıb, ona görə səhifə guest kimi render olunur.',
  },
  {
    title: 'Hamı guest səhifəsini alır',
    caption:
      'Ana da, Ben də login olub və hər ikisi bir cache-lənmiş render-dən Hi guest görür. Burada bu səhv salamdır; session-dan render olunan səhifədə itmiş səbət və ya səhv qiymət ola bilər.',
  },
  {
    title: 'varies cookie-ni key-ə qoyur',
    caption:
      "/me rule-u varies: ['cookie'] əlavə edir. Nitro indi Cookie header-ini ötürür və onun hash-ini cache key-ə əlavə edir, ona görə hər cookie öz entry-sini alır.",
  },
  {
    title: 'Hər istifadəçiyə bir entry',
    caption:
      'Ana-nın və Ben-in ilk ziyarətləri ayrıca render olunur (render me for ana, for ben) və hər biri öz adını görür. Ana-nın ikinci ziyarəti render çap etmir: öz entry-sindən gəldi.',
  },
  {
    title: 'Hamı üçün eyni olanı cache-lə',
    caption:
      'İstifadəçiyə görə cache yalnız istifadəçi eyni səhifəni maxAge ərzində yenidən açanda faydalıdır. Session-dan qurulan səhifələr üçün daha sadə düzəliş heç cache rule-u olmamasıdır; əvəzinə onların fetch etdiyi public data-nı cache-lə.',
  },
]

export const legend = [
  'işdə olan request və ya render',
  'sakit duran rule və ya cache entry',
  'düzgün verildi, render qənaət olundu',
  'bu ziyarətçi üçün səhv səhifə',
  'istifadə olunmur',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>Cache-lənmiş route</Term> bir response saxlayır və <Code>maxAge</Code> bitənə qədər onu{' '}
          <Term>cache key</Term>-inə uyğun gələn hər request-ə verir. Default olaraq key path-dır (query string ilə), ona görə{' '}
          <Code>/account</Code> istəyən hər kəs bir entry-ni paylaşır. Nitro həm də cache-lənmiş səhifəni request-in
          soyulmuş kopyası ilə render edir: yalnız <Code>varies</Code>-də adı çəkilən header-lər keçir. Kimin soruşduğundan
          asılı olan səhifə ya bu məlumatı itirir (hamı guest səhifəsini alır), ya da key istifadəçini nəzərə almayıb cookie
          keçəndə bir istifadəçinin səhifəsini növbətiyə göstərir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-micro" name="Public səhifələr">
            hamı üçün eyni olanlar (qiymət siyahısı, blog post): onları cache-lə. Bir render minlərlə request-ə xidmət edir.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Şəxsi səhifələr">
            cookie və ya session-dan qurulanlar: onlara cache rule-u vermə. <Code>varies</Code>-siz cache-lənəndə cookie-siz
            render olunurlar.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="varies">
            <Code>{"varies: ['cookie']"}</Code> header-i ötürür və onun hash-ini key-ə əlavə edir: hər fərqli cookie üçün bir
            entry.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="getKey">
            xüsusi key bütün default key-i, path və <Code>varies</Code> header-ləri daxil olmaqla əvəz edir. Onun kənarda
            qoyduğunu istifadəçilər paylaşır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Route-u yalnız hər ziyarətçi maxAge saniyə ərzində eyni byte-ları almalıdırsa cache-lə.',
            'Cookie, session və ya auth header oxuyan səhifələri cache-siz saxla; əvəzinə onların fetch etdiyi public data-nı cache-lə.',
            'İstifadəçiyə görə cache-ləmək məcburiyyətindəsənsə, header-i varies-də sadala və default key-i saxla.',
            'Xüsusi getKey response-un asılı olduğu hər şeyi daxil etməlidir: istifadəçini, query-ni, dili.',
            'Caching-i heç vaxt bir istifadəçi ilə yox, ardıcıl iki fərqli istifadəçi ilə test et.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Mənim maşınımda işləyir">
            Bir nəfər test edəndə cache-lənmiş şəxsi səhifə qaydasında görünür: ilk render onunku idi. Bug yalnız ikinci
            istifadəçi <Code>maxAge</Code> ərzində gələndə görünür.
          </Trap>
          <Trap title="swr eyni cache-dir">
            <Code>swr: 60</Code> <Code>{'cache: { maxAge: 60, swr: true }'}</Code> olur: eyni entry, yenilənərkən köhnə
            halda verilir, ona görə eyni qaydalar keçərlidir (server-in qarşısındakı CDN-ə də).{' '}
            <Code>{'cache: false'}</Code> path-da daha geniş <Code>/**</Code> rule-u altında caching-i söndürür.
          </Trap>
          <Trap title="Nitro nəyi saxlamaqdan imtina edir">
            Cookie təyin edən və ya <Code>Cache-Control: private</Code> ya da <Code>no-store</Code> göndərən response
            saxlanmır. Bu login response-larını qoruyur, amma onu yeganə qoruyucun kimi qəbul etmə.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə real Nuxt 4.7 ilə build olunur (production build), Node server-i ilə Nitro-nun default in-memory cache-i
            ilə verilir. <Code>run.js</Code> hər request-lə fərqli <Code>Cookie</Code> header-i göndərərək bir neçə
            istifadəçini oynayır və səhifənin paragrafını çap edir; <Code>server · render …</Code> sətirləri hansı
            request-lərin həqiqətən render olunduğunu göstərir. Ümumi HTTP caching-i Web kursunun{' '}
            <LessonLink course="web" slug="caching">
              caching dərsi
            </LessonLink>{' '}
            göstərir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bu cache-i approve edərdinmi? Əvvəl Ana, sonra Ben /api/me çağırır. Hər biri nə alır?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. varies cookie-ni ötürür, ona görə Ana-nın request-i user=ana ilə render olunur, amma getKey key-i sabit 'me' ilə əvəz edir və cookie-ni ondan atır. Ben-in request-i Ana-nın entry-sinə düşür və onun data-sını alır. getKey-i sil (və ya istifadəçini ona daxil et)."
          />
          <Quiz
            filename="predict.js"
            question="Cache-lənmiş handler neçə dəfə işlədiyini sayır. Üç request nə çap edir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Default key query daxil olmaqla tam URL-i saxlayır, ona görə id=1 bir dəfə işləyir və təkrar cache-dən verilir (runs yenə 1). id=2 yeni key-dir və handler-i yenidən işlədir."
          />
          <Quiz
            filename="predict.js"
            question="Cache-lənmiş handler varies olmadan cookie-ni oxuyur. Ana və Ben nə alır?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Cache-lənmiş handler yalnız varies-də sadalanan header-ləri görür, ona görə getCookie heç nə tapmır: undefined üçün bir dəfə işləyir və hər ikisi bir entry-dən nobody alır."
          />
        </div>
      </Section>
    </Article>
  )
}
