import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Errors". Technical terms (createError, status code, setup, route, error page, fatal, payload…)
 * and code stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Uğursuz olan API route',
    caption:
      'createError status code və message ilə error yaradır. Server route-da throw olunanda o, cavabın özü olur: status 503, body { statusMessage: "DB down" }.',
  },
  {
    title: 'useFetch onu tutur',
    caption:
      'Səhifə /api/user-i fetch edir. 503 setup-da throw etmir: useFetch onu error-a qoyur və səhifə davam edir. Səhifənin özü 200 cavab verir.',
  },
  {
    title: 'Ona görə onu sən render edirsən',
    caption:
      'Uğursuz fetch səhifənin göstərməli olduğu data-dır. Burada user: 503 çap edir. v-if-i unutsan, səhifə heç nə olmamış kimi, boş data ilə render olunur.',
  },
  {
    title: 'Setup-da throw səhifəni dayandırır',
    caption:
      '/post/9 üçün setup 404 ilə createError throw edir. Nuxt səhifəni atır, əvəzində app/error.vue-nu render edir və cavabın status-u error-unkudur: 404.',
  },
  {
    title: 'error.vue error-u prop kimi alır',
    caption:
      'app/error.vue bütün tətbiqi, layout-lar daxil, əvəz edir. Onun error prop-unda statusCode və statusMessage var, ona görə 404 No post 9 göstərir. Crawler real 404 görür.',
  },
  {
    title: 'Planlamadığın error',
    caption:
      '/post/x üçün setup içində database detalı olan adi Error throw edir. Nuxt hamısını server-də log edir: message və cause ilə.',
  },
  {
    title: 'Ziyarətçi 500 Server Error alır',
    caption:
      'Cavab 500-dür və error.vue yalnız Server Error göstərir: unhandled error-un message-i server-də qalır. createError-un message-i isə olduğu kimi göndərilir.',
  },
  {
    title: 'Brauzerdə showError',
    caption:
      'Hydration-dan sonra break düyməsi showError çağırır. O, tətbiqin error-unu təyin edir və error.vue səhifəni yerindəcə əvəz edir: 418 Teapot, səhifə yüklənmədən.',
  },
  {
    title: 'clearError tətbiqi geri qaytarır',
    caption:
      'error.vue-nun back düyməsi redirect ilə clearError çağırır. Error təmizlənir, router /post/1-ə gedir və səhifə fetch error-u ilə birlikdə yenidən render olunur.',
  },
]

export const legend = ['throw edir və ya indi işdədir', 'sakit durur', 'idarə olundu, lazım olduğu kimi göstərildi', 'error, uğursuz request', 'təmizləndi']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Error-un harada throw olunması onun başına nə gələcəyini həll edir. <Code>createError</Code>{' '}
          <Term>status code</Term> və message ilə error yaradır; server route-da throw olunanda həmin route-un cavabı olur,
          səhifənin setup-ında throw olunanda səhifəni <Code>app/error.vue</Code> ilə əvəz edir və status-u təyin edir.
          Uğursuz <Code>useFetch</Code> ümumiyyətlə throw etmir: <Code>error</Code>-u doldurur və səhifə adi qaydada render
          olunur.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="server/api-də throw">
            route error-un status-u və message-i ilə JSON cavab verir. Onu fetch edən səhifə yenə 200 cavab verir.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Səhifə setup-ında throw (server)">
            tətbiqin yerinə error.vue render olunur və cavab error-un status-unu alır: crawler-lər üçün real 404.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Unhandled (adi Error)">
            500, ziyarətçi Server Error görür, detallar isə yalnız server log-una gedir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="showError / clearError">
            brauzerdə: error səhifəsini qəsdən göstər və ondan çıx (istəsən redirect ilə).
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'useFetch-dən gələn error-u yoxla və render et; uğursuz fetch exception deyil.',
            'URL-in adlandırdığı şey yoxdursa, setup-da createError({ statusCode: 404 }) throw et ki, cavab real 404 olsun.',
            'createError message-lərini ziyarətçi üçün yaz: statusMessage və ya message-ə nə qoysan, brauzerə göndərilir.',
            'Gözlənilməz error-ların message-ini createError-a köçürmək əvəzinə onları unhandled burax (və ya özün log et).',
            'Brauzerdə ilk yüklənmədən sonra throw olunan error-ların error.vue-ya çatması üçün fatal: true (və ya showError) lazımdır.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Tutulmuş error-un message-ini yenidən throw etmək">
            <Code>{'createError({ statusMessage: e.message })'}</Code> gizli server detalını açıq edir. Database message-ində
            çox vaxt host, user və ya daha pisi olur.{' '}
            <LessonLink course="sec" slug="secrets">
              Secrets dərsinə
            </LessonLink>{' '}
            bax.
          </Trap>
          <Trap title="Naviqasiyadan sonra boş səhifə">
            Server-də hər error fatal-dır. Brauzerdə səhifəyə naviqasiya zamanı throw olunan error default olaraq fatal
            deyil: console-a log olunur və səhifə heç nə render etmir. <Code>fatal: true</Code> əlavə et.
          </Trap>
          <Trap title="JSON və ya HTML">
            Nuxt səhifə error-una error.vue-nun HTML-i ilə yalnız request <Code>text/html</Code> qəbul edəndə cavab verir,
            brauzerlər etdiyi kimi. Adi <Code>curl</Code> və ya <Code>fetch</Code> eyni status ilə JSON alır; driver
            header-i buna görə göndərir.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə real Nuxt 4.7 ilə build olunur (production build), Node server-i ilə verilir və headless Edge-də açılır.{' '}
            <Code>server · </Code> bloku Nitro-nun unhandled error-u öz log-udur (port <Code>{'<port>'}</Code> ilə əvəz
            olunub). Build Nuxt-un error class adını minify edir, ona görə checker onu{' '}
            <Code>Error: No shop</Code> kimi çap edir. Qalan sətirlər driver olan <Code>run.js</Code>-dən gəlir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bu PR-ı approve edərdinmi? /api/report-u çağıran nə alır?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. createError statusMessage-ini çağırana göndərir, ona görə database user-i və parolu route-u çağıran hər kəsə gedir. Real error-u server-də log et və 'Report failed' kimi sabit message göndər."
          />
          <Quiz
            filename="predict.js"
            question="Signup API 409 cavab verir. Səhifə hansı status ilə cavab verir və nə göstərir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Səhifə 200 cavab verir: useFetch 409-u tutdu və throw etmək əvəzinə error-a qoydu. Səhifə error-dakı status-u və message-i göstərir. Səhifənin özünü uğursuz etmək üçün setup-dan createError throw et."
          />
          <Quiz
            filename="predict.js"
            question="Ziyarətçi mövcud olmayan mağazaya klikləyir. Nə görür?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Setup brauzerdə işlədi və throw etdi, amma brauzerdə throw olunan createError fatal deyil, ona görə error.vue heç vaxt görünmür: error console-a gedir və səhifə boşdur. fatal: true əlavə et. /shop/9-un tam yüklənməsi 404 səhifəsini göstərərdi, çünki server-də hər error fatal-dır."
          />
        </div>
      </Section>
    </Article>
  )
}
