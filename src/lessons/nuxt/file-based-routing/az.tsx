import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "File-based routing". Technical terms (route, router, page, parent, child, setup, hydration,
 * catch-all, server, browser…) and code stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'pages/-dəki hər fayl bir route-dur',
    caption:
      'Router faylı yoxdur. Build zamanı Nuxt app/pages-i oxuyur və route cədvəlini yazır: index.vue /, users.vue /users olur, addakı [id] isə parametrdir.',
  },
  {
    title: 'Cədvəl, router-in gördüyü kimi',
    caption:
      'Server-də router-dən route-larını soruşmaq cədvəli çap edir. Nuxt hər route-u faylının adı ilə adlandırıb: users-id, users, index, slug. Sıra qovluq sırası deyil.',
  },
  {
    title: 'Router route-ları nə qədər dəqiq olduqlarına görə sıralayır',
    caption:
      'Statik hissələr parametrləri üstələyir, catch-all isə fayl adlarından asılı olmayaraq sonda gəlir. Ona görə [...slug].vue heç vaxt /users-i udmur: yalnız heç nəyin tutmadığını alır.',
  },
  {
    title: '[id] parametrə çevrilir',
    caption:
      '/users/7 /users/:id-ə uyğun gəlir. Səhifə dəyəri useRoute().params.id ilə oxuyur və setup-ı server-də işləyir: log sətri server sətridir.',
  },
  {
    title: 'Parent səhifə child-ı bürüyür',
    caption:
      'users.vue və users/ qovluğu birlikdə olduğu üçün users.vue parent, [id].vue isə onun child-ıdır. Child parent-in <NuxtPage /> qoyduğu yerdə render olunur.',
  },
  {
    title: 'Tək parent boş slot render edir',
    caption:
      '/users parent-ə uyğun gəlir, amma heç bir child uyğun gəlmir, ona görə <NuxtPage /> heç nə render etmir. /users orada nəsə göstərməlidirsə, users/index.vue əlavə et.',
  },
  {
    title: 'Catch-all qalanını toplayır',
    caption:
      '/blog/2024/hi-yə başqa heç nə uyğun gəlmir, ona görə onu [...slug].vue alır, params.slug isə hissələrin array-idir. Xüsusi 404 səhifəsi də adətən burada olur.',
  },
  {
    title: 'Brauzerdə setup yenidən işləyir',
    caption:
      '/users/7-ni brauzerdə açmaq onu server-də render edir, sonra hydrate edir: eyni setup brauzerdə yenidən işləyir, ona görə render user 7 hər iki tərəfdə çap olunur.',
  },
  {
    title: 'Link server-siz naviqasiya edir',
    caption:
      'Hydration-dan sonra router brauzerdə yaşayır. /users/8-ə NuxtLink-ə klik child-ı orada render edir: render user 8 brauzer sətridir, server isə heç nə log etmir.',
  },
  {
    title: 'Hər iki tərəfdə eyni cədvəl',
    caption:
      'URL /users/8-dir və səhifə user 8-i göstərir. Server və brauzer fayllarından qurulan bir route cədvəlini işlədir, ona görə link və tam səhifə yüklənməsi eyni səhifəyə düşür.',
  },
]

export const legend = ['indi işdədir', 'sakit duran fayl və ya route', 'uyğun gəldi, render olundu', 'yenidən render olundu və ya boş', 'uyğunluq yoxdur']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Vue Router ilə Vue tətbiqinin əl ilə yazdığın router faylı var. Nuxt onu sənin yerinə yazır: build zamanı{' '}
          <Code>app/pages</Code>-i oxuyur və hər <Code>.vue</Code> faylını route-a çevirir. Faylın yolu URL-dir, kvadrat
          mötərizələr parametrdir, eyni adlı qovluğun yanındakı səhifə isə child-ları onun{' '}
          <Code>{'<NuxtPage />'}</Code>-ində render olunan <Term>parent</Term>-dir. Eyni cədvəl ilk request üçün server-də,
          ondan sonrakı hər link üçün brauzerdə işləyir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Fayllardan yollar">
            <Code>index.vue</Code> qovluğun öz URL-i, <Code>[id].vue</Code> parametr, <Code>[[lang]]</Code> optional
            parametr, <Code>[...slug].vue</Code> isə qalan hər şeydir, array kimi.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Siyahı yox, sıralama">
            router route-ları nə qədər dəqiq olduqlarına görə sıralayır: <Code>/posts/new</Code>{' '}
            <Code>/posts/:id</Code>-ni üstələyir, catch-all isə həmişə sonda gəlir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Adlandırma ilə iç-içə">
            <Code>users.vue</Code> və <Code>users/</Code> qovluğu parent və onun child-larını yaradır; parent-də{' '}
            <Code>{'<NuxtPage />'}</Code> olmasa, child-lar heç vaxt görünmür.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="İki tərəf">
            ilk səhifə server-də render olunur və brauzerdə hydrate olunur (setup hər ikisində işləyir). Ondan sonra{' '}
            <Code>NuxtLink</Code> yalnız brauzerdə naviqasiya edir.{' '}
            <LessonLink course="vue" slug="ssr-and-hydration">
              Vue SSR dərsi
            </LessonLink>{' '}
            hydration-ın nəyi yoxladığını göstərir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Faylları istədiyin URL-ə görə adlandır; parametrləri yolu parse edərək yox, useRoute().params ilə oxu.',
            'Parent səhifə child-ın yerində <NuxtPage /> render etməlidir, yoxsa child səssizcə itir.',
            'Parent URL-in özü child slot-unda nəsə göstərməlidirsə, folder/index.vue əlavə et.',
            'Naməlum URL-ləri 404.vue adlı səhifə ilə yox, app/error.vue (və ya 404 status qoyan catch-all) ilə idarə et.',
            'Tətbiq daxilindəki linklər üçün NuxtLink işlət ki, naviqasiya yeni səhifə yükləmək əvəzinə brauzerdə qalsın.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="pages/404.vue sadəcə /404-dür">
            O, hər hansı fayl kimi route olur. Naməlum URL yenə də 404 status ilə Nuxt-un error səhifəsini alır, sənin
            səhifən isə yalnız /404 yazanlara göstərilir. Tapılmadı səhifəsi üçün <Code>app/error.vue</Code> işlət.
          </Trap>
          <Trap title="Catch-all 200 cavabı verir">
            <Code>[...slug].vue</Code> hər naməlum URL-i tutur və sən başqa cür deməsən, 200 status qaytarır, ona görə
            crawler-lər tapılmadı səhifəni index edir. Orada <Code>{'createError({ statusCode: 404 })'}</Code> throw et və
            ya status-u təyin et.
          </Trap>
          <Trap title="İlk səhifədə setup iki dəfə işləyir">
            Səhifənin setup-ındakı kod server-də və hydration zamanı yenidən işləyir. Oradakı log-lar, sayğaclar və
            fetch-lər iki dəfə baş verir; data dərsləri <Code>useFetch</Code>-in ikinci request-dən necə qaçdığını
            göstərir.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə real Nuxt 4.7 ilə build olunur (production build), Node server-i ilə verilir və headless Edge-də açılır.
            Sətirlər harada işlədiyinə görə işarələnib: <Code>server · </Code>, <Code>browser · </Code>; qalanını
            səhifələri request edən və linkə klikləyən driver, <Code>run.js</Code> çap edir. Route cədvəli{' '}
            <Code>useRouter().getRoutes()</Code>-dan gəlir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bu 404 səhifəsini approve edərdinmi? /pricing-ə gələn nə alır?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. 404.vue sadəcə /404 route-udur. /pricing heç nəyə uyğun gəlmir, ona görə Nuxt 404 status və öz error səhifəsi ilə cavab verir, xüsusi mətn isə heç vaxt görünmür. Səhifəni app/error.vue-ya qoy."
          />
          <Quiz
            filename="predict.js"
            question="Hər iki fayl /posts/new-ə uyğun gələ bilər. İki request nə göstərir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Router statik seqmenti parametrdən üstün tutur, ona görə /posts/new fayl sırasından asılı olmayaraq new.vue-ya gedir. /posts/12 yalnız [id].vue-ya uyğun gəlir."
          />
          <Quiz
            filename="predict.js"
            question="users.vue-da <NuxtPage /> yoxdur. /users/7 parent-i, child-ı, yoxsa hər ikisini göstərir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Route parent və child-a uyğun gəlir və parent render olunur. Amma child yalnız parent-in <NuxtPage /> qoyduğu yerdə görünür, o da yoxdur, ona görə user 7 yoxdur."
          />
        </div>
      </Section>
    </Article>
  )
}
