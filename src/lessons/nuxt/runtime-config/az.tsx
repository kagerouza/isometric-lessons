import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Runtime config". Technical terms (runtimeConfig, key, env, build, public, private, secret,
 * server route, HTML…) and code stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Config-də elan olunan key-lər',
    caption:
      'runtimeConfig tətbiqin oxuduğu hər setting-i default ilə sadalayır. apiSecret private-dir; public altındakı hər şey brauzer üçün də nəzərdə tutulub.',
  },
  {
    title: 'Environment onları start-up-da əvəz edir',
    caption:
      'Build bitib; sonra server NUXT_API_SECRET və NUXT_PUBLIC_SHOP ilə start olur. Nuxt hər birini öz key-inə bağlayır (camelCase-dən SNAKE_CASE-ə) və default-u əvəz edir.',
  },
  {
    title: 'API route secret-i oxuyur',
    caption:
      'Server route-da useRuntimeConfig() əvəz olunmuş dəyərləri qaytarır: sk_live_42. Eyni build, başqa environment, başqa dəyər: heç nə yenidən build olunmur.',
  },
  {
    title: 'Config-dəki process.env bir dəfə, build-də oxunur',
    caption:
      'baked nuxt.config.ts-in içində process.env.BAKED-dən gəlir. Bu fayl build zamanı, BAKED təyin olunmayanda işləyir. Onu start-up-da təyin etmək heç nəyi dəyişmir: unset at build.',
  },
  {
    title: 'Server-dəki səhifə hər şeyi görür',
    caption:
      '/-i render etmək setup-ı server-də işlədir, orada useRuntimeConfig()-də private key-lər də var: sk_live_42 və Tea Shop. Server kodu secret-i oxuya bilər.',
  },
  {
    title: 'Public key-lər HTML-də gedir',
    caption:
      'Səhifəyə public dəyərlər brauzerdə lazımdır, ona görə Nuxt config-in public hissəsini HTML-ə yazır. Tea Shop oradadır, public altındakı hər şey də.',
  },
  {
    title: 'Private key-lər getmir',
    caption: 'HTML-də sk_live yoxdur. Brauzerə yalnız public gedir; private key-lər server prosesində qalır.',
  },
  {
    title: 'Brauzerdə secret undefined-dir',
    caption:
      'Hydration setup-ı brauzerdə yenidən işlədir. Orada useRuntimeConfig()-də yalnız public var: secret undefined-dir, shop Tea Shop-dur. Secret lazım olan kod server/-ə aiddir.',
  },
]

export const legend = ['indi oxunur', 'sakit duran config və ya env', 'aid olduğu yerdə oxundu', 'build-də bişirildi və ya sızır', 'undefined, yoxdur']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          nuxt.config.ts-dəki <Code>runtimeConfig</Code> hər setting-i default ilə elan edir. Build olunmuş server start
          olanda key-lərin adı ilə adlanan environment dəyişənləri (<Code>NUXT_</Code> + SNAKE_CASE-də key, public-lər
          üçün <Code>PUBLIC_</Code> ilə) default-ları əvəz edir, ona görə bir build hər yerdə işləyir. Private key-lər
          yalnız server prosesində var; <Term>public</Term> hissə brauzer oxuya bilsin deyə hər səhifənin HTML-inə yazılır.
        </p>
        <KeyList>
          <KeyItem swatch="bg-micro" name="Private key">
            <Code>NUXT_API_SECRET</Code> ilə təyin olunan <Code>apiSecret</Code>: server route-larda və server-də işləyən
            setup-da oxunur; brauzerdə <Code>undefined</Code>-dir.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Public key">
            <Code>NUXT_PUBLIC_SHOP</Code> ilə təyin olunan <Code>public.shop</Code>: hər yerdə oxunur və səhifənin
            source-una baxan hər kəsə görünür.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="nuxt.config-də process.env">
            config yüklənəndə, build zamanı bir dəfə oxunur. Həmin dəyişəni start-up-da dəyişmək heç nə etmir.
          </KeyItem>
          <KeyItem swatch="bg-neutral" name="Elan olunmamış key">
            config-də <Code>debug</Code> key-i olmadan <Code>NUXT_DEBUG</Code> nəzərə alınmır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Hər key-i runtimeConfig-də default ilə elan et; environment yalnız mövcud key-ləri əvəz edə bilər.',
            'public altına yalnız səhifədə çap edəcəyin dəyəri qoy; heç vaxt secret key qoyma.',
            'Dəyərləri nuxt.config.ts-in içində process.env ilə yox, start-up-da NUXT_… dəyişənləri ilə təyin et.',
            'Dəyişəni key-in adı ilə dəqiq adlandır: apiSecret NUXT_API_SECRET-dir, stripe.secretKey NUXT_STRIPE_SECRET_KEY-dir.',
            'Secret lazım olan kod server/-də (API route-da) işləyir, səhifə isə həmin route-u çağırır.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="public altında secret">
            Dərhal işləyir (brauzer onu oxuya bilir), problem də məhz budur: o, hər səhifənin HTML-indədir. Brauzer üçün
            nəzərdə tutulan key-lər (publishable key) orada qaydasındadır; secret key-lər heç vaxt.{' '}
            <LessonLink course="sec" slug="secrets">
              Secrets dərsinə
            </LessonLink>{' '}
            bax.
          </Trap>
          <Trap title="Az qala düzgün olan ad">
            <Code>API_SECRET</Code> və ya <Code>NUXT_APISECRET</Code> <Code>apiSecret</Code>-ə uyğun gəlmir, ona görə
            default qalır və heç nə xəbərdarlıq etmir. Start-up-da hansı key-lərin təyin olunduğunu (dəyərlərini heç vaxt)
            çap et.
          </Trap>
          <Trap title="Build-də bişirilmiş">
            nuxt.config.ts-dəki <Code>process.env.X</Code> build zamanı hesablanır və nəticə output-da saxlanır. CI
            maşınında edilmiş build o maşının dəyərini hər environment-də saxlayır.{' '}
            <LessonLink course="ship" slug="secrets-in-the-build">
              Secrets in the build
            </LessonLink>{' '}
            dərsinə bax.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə real Nuxt 4.7 ilə build olunur (production build), Node server-i ilə verilir və headless Edge-də açılır.{' '}
            <Code>// @env:</Code> sətirləri server-in environment-ini build-dən sonra, start-up-da təyin edir. Səhifənin
            sətri server-dən iki dəfə (biri <Code>page()</Code> üçün, biri brauzerin request-i üçün) və brauzerdən bir dəfə
            çap olunur. Secret-lər saxtadır.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bu PR-ı approve edərdinmi? Səhifə nə göstərir və key HTML-dədirmi?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. İşləyir və tələ də budur: public config HTML-ə yazılır, ona görə secret key hər ziyarətçiyə gedir. sk_live key-lərini private saxla və payment provider-i server route-dan çağır; public altına yalnız publishable key aiddir."
          />
          <Quiz
            filename="predict.js"
            question="Start-up-da iki dəyişən təyin olunub. /api/key nə qaytarır?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="none: heç bir ad uyğun gəlmir. apiSecret NUXT_API_SECRET ilə təyin olunur (NUXT_ üstəgəl SNAKE_CASE-də key). API_SECRET-də prefix yoxdur, NUXT_APISECRET-də isə sözlər arasında alt xətt yoxdur."
          />
          <Quiz
            filename="predict.js"
            question="Route nə çap edir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="NUXT_STRIPE_SECRET_KEY iç-içə stripe.secretKey key-inə bağlanır və onu əvəz edir. NUXT_DEBUG-un runtimeConfig-də uyğun key-i yoxdur, ona görə nəzərə alınmır və c.debug undefined-dir."
          />
        </div>
      </Section>
    </Article>
  )
}
