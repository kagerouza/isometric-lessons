import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Reload, hard reload, empty cache". Technical terms (reload, hard reload, cache, ETag,
 * max-age, no-cache, service worker, request…) and code stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Server caching barədə nə deyir',
    caption: 'Hər fayl ETag ilə gəlir. index.html və app.js no-cache deyir: kopiyanı saxla, amma işlətməzdən əvvəl soruş. data.json max-age=3600 deyir: kopiyanı bir saat soruşmadan işlət.',
  },
  {
    title: 'Reload: 304 Not Modified',
    caption: 'Adi reload hər no-cache fayl barədə yenidən soruşur. Server ETag-ləri müqayisə edir və body-siz 304 cavabı verir: kopiya hələ yaxşıdır. Hər 304 bir round trip-dir, amma kiçik.',
  },
  {
    title: 'Reload: max-age server-i ötürür',
    caption: 'data.json hələ təzədir, ona görə brauzer ümumiyyətlə soruşmur. Size sütunu (disk cache) deyir və server request-i heç görmür. max-age-in verdiyi budur, köhnə faylı yapışqan edən də budur.',
  },
  {
    title: 'Brauzer necə soruşdu',
    caption: 'app.js-ə, sonra Request Headers-ə klik et: If-None-Match brauzerdəki kopiyanın ETag-ini aparır. Yükləməni 304-ə çevirən məhz bu header-dir.',
  },
  {
    title: 'Hard reload: sual yox, tam yükləmə',
    caption: 'Shift+reload (Ctrl+Shift+R) If-None-Match göndərmir, ona görə səhifənin yüklədiyi hər fayl body ilə 200 qayıdır. etag sent undefined-dir: brauzer heç nəyi yoxmuş kimi davrandı.',
  },
  {
    title: 'Amma sonrakı fetch yenə cache-ə düşür',
    caption: 'data.json səhifə yükləndikdən sonra fetch olunur, ona görə hard reload onu əhatə etmir: o yenə disk cache-dən gəlir. Kodun sonra yüklədiyi fayllar hard reload-dan sonra da köhnə qala bilər.',
  },
  {
    title: 'Empty cache and hard reload',
    caption: 'DevTools açıq olanda reload düyməsinə sağ klik et, “Empty cache and hard reload” seç. Cache əvvəlcə silinir, ona görə data.json-un gələcəyi yer yoxdur: hər şey server-dən 200-dür.',
  },
  {
    title: 'Əvvəl service worker cavab verir',
    caption: '/pwa/-də service worker install zamanı səhifəni və app.js-i cache edib. Reload-da hər ikisinə öz cache-indən cavab verir: Size sütunu (ServiceWorker) deyir və server heç nə almır. Deploy bu tab-a çata bilmir.',
  },
  {
    title: 'Hard reload onu ötürür',
    caption: 'Hard reload service worker-i bir yükləmə üçün ötürür, ona görə server hər iki request-i görür. Növbəti adi reload-da worker geri qayıdır. Onu birdəfəlik dayandırmaq üçün: Application → Service workers → Unregister və ya Clear site data.',
  },
]

export const legend = ['indi işdədir', 'sakit duran fayl və ya kopiya', 'server-dən təzə', 'soruşmadan verilib', 'ötürülüb, silinib']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Reload bir şey deyil. Hər növü fayl-fayl fərqli qərar verir: brauzerdəki kopiyanı işlətmək, server-dən onun
          hələ yaxşı olub-olmadığını soruşmaq və ya yenidən yükləmək. Bütün bunların qarşısında isə HTTP cache-ə hələ
          baxılmamış cavab verən <Term>service worker</Term> dura bilər. “Reload etdim, yenə köhnə versiyanı görürəm”
          demək olar həmişə bu qatlardan birinin ona deyiləni dəqiq etməsidir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Reload (F5, Ctrl+R)">
            səhifəni və onun no-cache fayllarını yenidən yoxlayır (dəyişməyibsə 304); max-age-i hələ bitməmiş fayllar
            birbaşa memory və ya disk cache-dən gəlir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Hard reload (Ctrl+Shift+R)">
            səhifənin yüklədiyi hər şey üçün cache-i nəzərə almır, If-None-Match göndərmir və həmin yükləmə üçün
            service worker-i ötürür.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Empty cache and hard reload">
            DevTools açıq olanda reload düyməsinə sağ klik. Əvvəlcə HTTP cache-i silir, ona görə sonrakı fetch-lər də
            şəbəkəyə gedir.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Service worker">
            öz cache-i, öz qaydaları. Adi reload-lar ondan keçir; onu yalnız hard reload, Unregister və ya Clear site
            data ötürür.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Faylın haradan gəldiyini oxumaq">
        <p>
          Cavab Network panelinin Size sütunundadır: byte sayı faylın şəbəkədən gəldiyini, <Code>(memory cache)</Code>{' '}
          və ya <Code>(disk cache)</Code> server-dən heç soruşulmadığını, <Code>(ServiceWorker)</Code> isə worker-in
          cavab verdiyini bildirir. Status sütununda 304 brauzerin soruşduğunu və kopiyanın hələ yaxşı olduğunu
          bildirir. DevTools açıq olanda hər yükləməni hard reload kimi etmək üçün Network-ün yuxarısında{' '}
          <Term>Disable cache</Term>-i işarələ; o service worker-i söndürmür, onun Application → Service workers altında
          öz açarları var: <Term>Update on reload</Term> (hər reload-da yeni worker-i install et) və{' '}
          <Term>Bypass for network</Term>. Bütün bunu header-lərin necə həll etdiyi{' '}
          <LessonLink course="web" slug="caching">
            Web platform kursunun caching dərsində
          </LessonLink>
          , worker-in cache-i və yenilənmə dövrü isə{' '}
          <LessonLink course="web" slug="service-workers">
            service worker-lər dərsində
          </LessonLink>{' '}
          izah olunur.
        </p>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Server-i günahlandırmazdan əvvəl Size sütununu oxu: (disk cache) və (ServiceWorker) ondan heç soruşulmadığını bildirir.',
            'İşləyərkən Disable cache-i işarəli saxla və yadda saxla ki, o service worker-ə heç nə etmir.',
            'Yükləmədən sonra fetch olunan fayllar köhnə ola bilərsə Empty cache and hard reload işlət; tək hard reload onlara çatmır.',
            'HTML-ə no-cache ver, uzun max-age-i isə yalnız məzmunu dəyişəndə adı dəyişən fayllara qoy (app.3f9a.js).',
            'İlişib qalmış service worker üçün daha çox reload yox, Application → Service workers → Unregister və ya Clear site data işlət.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Adı heç dəyişməyən faylda max-age">
            Quiz 1 <Code>app.js</Code>-i bir illik max-age ilə verir. Adi reload səhifəni yenidən yoxlayır, amma app.js-i
            soruşmadan memory-dən götürür, ona görə düzəldilmiş app.js köhnəsi olan heç kimə çatmır. Fayl adını hash et
            və ya no-cache işlət.
          </Trap>
          <Trap title="Hard reload-dan sonra işləyir, deməli düzəlib">
            Hard reload problemi bir dəfə, sənin üçün gizlədir. İstifadəçilərin F5 basır və ya sadəcə geri qayıdır və
            cache-dəki faylı və ya service worker-in kopiyasını alır. Adi reload ilə, daha yaxşısı Disable cache
            söndürülmüş halda yoxla.
          </Trap>
          <Trap title="Console-un göstərdiyi">
            Nümunə localhost:5300-də xidmət olunan kiçik saytdır və headless Edge-də açılır. <Code>run.js</Code> onu
            DevTools pəncərəsinin işlətdiyi Chrome DevTools Protocol üzərindən idarə edir: <Code>page.reload()</Code>{' '}
            <Code>Page.reload</Code>-dur, hard reload üçün <Code>ignoreCache</Code> ilə, cache-i boşaltmaq üçün isə əvvəlcə{' '}
            <Code>Network.clearBrowserCache</Code> ilə; Size sütununun etiketləri Network event-lərindəki{' '}
            <Code>fromDiskCache</Code>, <Code>requestServedFromCache</Code> və <Code>fromServiceWorker</Code>-dən gəlir.{' '}
            <Code>served()</Code> test server-inin öz log-udur. <Code>browser ·</Code> ilə başlayan sətirlər səhifənin öz
            console mesajlarıdır.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="app.js max-age=31536000 ilə verilir. Adi reload-dan sonra server nə alıb?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Səhifə no-cache-dir, ona görə yenidən yoxlanır (304). app.js bir il təzədir, ona görə memory cache-dən gəlir və server yalnız / üçün request-i görür. Yeni app.js server-də görünmədən qalardı."
          />
          <Quiz
            filename="predict.js"
            question="Disable cache işarəlidir və səhifənin service worker-i var. Reload-da fayllar haradan gəlir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Disable cache service worker-i yox, HTTP cache-i söndürür. Worker əvvəlki kimi öz cache-indən cavab verir. Onu ötürmək üçün Bypass for network, hard reload və ya Unregister işlət."
          />
          <Quiz
            filename="predict.js"
            question="Bu PR-ı təsdiq edərdinmi? Naviqasiyanı sürətləndirmək üçün HTML səhifəni bir gün cache edir."
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Xeyr. /home-a link ilə keçmək indi səhifəni server-dən soruşmadan disk cache-dən götürür, ona görə hər deploy-dan sonra bir gün istifadəçilər köhnə koda göstərən köhnə HTML alır. HTML-i no-cache saxla, əvəzinə hash olunmuş asset-ləri cache et."
          />
        </div>
      </Section>
    </Article>
  )
}
