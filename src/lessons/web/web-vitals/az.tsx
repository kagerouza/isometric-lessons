import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Core Web Vitals". Technical terms (LCP, CLS, INP, layout shift, entry, observer, frame, paint,
 * main thread, handler, task…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Geriyə baxan observer-lər',
    caption:
      'İki PerformanceObserver: biri largest-contentful-paint, biri layout-shift üçün. buffered: true observe() çağırılmazdan əvvəl yazılmış entry-ləri də verir, ona görə ilk paint-dən heç nə itmir.',
  },
  {
    title: 'İlk paint: ən böyüyü h1-dir',
    caption:
      'İlk paint-də ekrandakı ən böyük mətn <h1>-dir, ona görə ilk LCP namizədi odur. “story” div-i daha hündürdür, amma içində bir qısa söz var: LCP qutunu yox, paint olunan mətni ölçür.',
  },
  {
    title: 'Daha böyük nəsə gec gəlir',
    caption:
      '1.2 s sonra banner-ə 100px ölçüdə “Late news” yazılır. İndi paint olunan ən böyük content odur, ona görə brauzer yeni LCP entry-si göndərir. LCP sonuncu namizəddir: bu səhifənin LCP-si bir saniyədən çoxdur.',
  },
  {
    title: 'Altındakı hər şey sıçradı',
    caption:
      'Banner story-nin üstünə əlavə olundu, ona görə story, ad slot və button aşağı düşdü. Hər görünən yerdəyişmə bir layout-shift entry-sidir: impact (ekranın nə qədəri tərpəndi) × distance (nə qədər uzağa).',
  },
  {
    title: 'Ayrılmış yer heç nəyi tərpətmir',
    caption:
      'Ad slot-un artıq min-height: 100px-i var idi, ona görə onu doldurmaq heç bir qutunun yerini dəyişmir. Layout-shift entry yoxdur, CLS dəyişmir. Gec gələn content üçün yer ayır (width, height, aspect-ratio, min-height), qoy istədiyi vaxt gəlsin.',
  },
  {
    title: 'Click məşğul handler-ə düşür',
    caption:
      'button.click() like()-ı işlədir, o da main thread-i 250 ms məşğul saxlayır. Task işləyəndə brauzer paint edə bilmir: click-in dəyişməli olduğu şey ekranda olduğu kimi qalır.',
  },
  {
    title: 'Növbəti frame onu gözləyir',
    caption:
      'requestAnimationFrame növbəti paint-dən düz əvvəl işləyir, ona görə click → rAF INP-nin ölçdüyünə yaxındır: input-dan növbəti frame-ə qədər. Burada 200 ms-dən çoxdur, INP bunu “needs improvement” sayır.',
  },
  {
    title: 'Üç rəqəm, üç səbəb',
    caption:
      'LCP: əsas content gec gəldi. CLS: content yer ayrılmadan əlavə olundu. INP: handler main thread-i tutdu. Yaxşı nəticə: real ziyarətlərin 75-ci percentile-ində LCP ≤ 2.5 s, CLS ≤ 0.1, INP ≤ 200 ms.',
  },
]

export const legend = [
  'bu addımda diqqətdə',
  'ayrılmış yer / main thread',
  'LCP namizədi, yaxşı nəticə',
  'tərpəndi, yavaş, pis nəticə',
  'adi səhifə qutusu',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Core Web Vitals ziyarətçinin gördüyü şey haqqında üç sualdır, hər birinə brauzerin səhifə yaşadıqca yazdığı
          entry-lər cavab verir. <Code>PerformanceObserver</Code> onları alır; <Code>buffered: true</Code> sənin
          script-in işləməzdən əvvəlkiləri də təkrar verir. Hər metrika hər səhifə açılışı üçün yazılır və real
          ziyarətlərin 75-ci percentile-ində qiymətləndirilir, ona görə buradakı kimi lab run-ları rəqəmi izah edir,
          amma field data-nı əvəz etmir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-micro" name="LCP: əsas content göründü?">
            <Term>Largest Contentful Paint</Term>: viewport-dakı ən böyük şəklin və ya mətn blokunun paint olunduğu an.
            Hər dəfə daha böyük nəsə paint olunanda yeni <Code>largest-contentful-paint</Code> entry-si gəlir; ilk
            input-dan əvvəlki sonuncu qalib gəlir. Yaxşı: ≤ 2.5 s.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="CLS: nəsə sıçradı?">
            <Term>Cumulative Layout Shift</Term>: görünən qutunun hər gözlənilməz yerdəyişməsi impact × distance ilə
            qiymətləndirilən bir <Code>layout-shift</Code> entry-sidir. CLS bu balların ən pis dəstəsidir (session
            window). Input-dan sonrakı 500 ms-dəki shift-lər sayılmır (<Code>hadRecentInput</Code>). Yaxşı: ≤ 0.1.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="INP: click edəndə cavab verdi?">
            <Term>Interaction to Next Paint</Term>: hər click, toxunuş və ya düymə basışı üçün input-dan handler-lər
            işlədikdən sonra paint olunan növbəti frame-ə qədər vaxt. Səhifənin INP-si təxminən ən pis interaction-dur.
            Yaxşı: ≤ 200 ms.
          </KeyItem>
        </KeyList>
        <p>
          Frame-ə nə lazım olduğu və brauzerin nə vaxt paint edə bildiyi CSS kursunun{' '}
          <LessonLink course="css" slug="frame-lifecycle">
            frame lifecycle
          </LessonLink>{' '}
          dərsinin mövzusudur; onu bloklayan task-ı tapmaq isə Debugging kursundakı{' '}
          <LessonLink course="debug" slug="long-tasks">
            Long tasks
          </LessonLink>{' '}
          dərsidir.
        </p>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'LCP: əsas şəkli və ya başlığı ilk HTML-in içinə qoy, şəklini preload et və onu client-side render-in arxasında gizlətmə.',
            'CLS: şəkillərə və embed-lərə width və height (və ya aspect-ratio) ver, reklam və banner-lər üçün slot ayır, gec gələn content-i oxucunun baxdığı yerin altına əlavə et.',
            'Transform və opacity ilə animasiya et: onlar qutuları yox, pikselləri tərpədir, ona görə heç vaxt layout shift sayılmır.',
            'INP: handler-ləri qısa saxla. Əvvəl görünən dəyişikliyi et, ağır işdən əvvəl isə yield et (await scheduler.yield() və ya requestAnimationFrame-dən sonra setTimeout).',
            'Field-də web-vitals kitabxanası və ya Chrome UX Report ilə ölç; səbəbi tapmaq üçün lab-dan istifadə et.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Bu INP modeldir">
            Real INP <Code>event</Code> timing entry-lərindən gəlir, brauzer isə onları yalnız trusted input üçün
            yaradır: real siçan, barmaq və ya düymə. <Code>el.click()</Code> heç birini yaratmır (test səhifəsindəki event
            observer onun üçün heç nə yazmadı), checker isə düymə basa bilmir. Ona görə nümunə click → növbəti{' '}
            <Code>requestAnimationFrame</Code> vaxtını ölçür, onun forması eynidir: input, handler, frame.
          </Trap>
          <Trap title="Böyük qutu böyük content deyil">
            400px-lik story div-i heç vaxt LCP olmadı: yalnız onun içində paint olunan mətn sayılır, “story” isə bir
            kiçik sözdür. CSS-də verilmiş hero background-u da, brauzerin görə bildiyi şəkil deyilsə, nəzərə alınmır.
          </Trap>
          <Trap title="Lab rəqəmləri dəyişir">
            Vaxtlar maşından və başqa nəyin işlədiyindən asılıdır. Nümunə bucket-lər çap edir, <Code>{'< 1 s'}</Code> və{' '}
            <Code>{'> 200 ms'}</Code>, və üç dəfə işlədilib; yalnız hər dəfə eyni qalan output göstərilir.
          </Trap>
          <Trap title="Arxa fon tab-ları">
            Arxa fondakı tab-da açılan səhifə gec paint edir və LCP-si çox pis görünür. web-vitals kitabxanası belə
            açılışları nəzərə almır; öz yazdığın observer isə alır.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.html"
            question="like() sayğacı yeniləyir, sonra 250 ms-lik işi requestAnimationFrame + setTimeout ilə planlayır. Nə log olunur?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Handler-in özü kiçikdir, ona görə növbəti frame yeni sayğacı dərhal paint edə bilir. Ağır iş o frame-dən sonra növbəyə qoyulan task-da işləyir. Ümumi iş eynidir, amma interaction artıq onu gözləmir."
          />
          <Quiz
            filename="predict.html"
            question="Eyni qutu iki dəfə 150px aşağı düşür: əvvəl transform ilə, sonra margin-top ilə. Nə log olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="transform layout-u dəyişmədən paint olunan pikselləri tərpədir, ona görə layout-shift entry yazılmır. margin-top isə a qutusunu tərpədir və b qutusunu da itələyir: bu, 0.1-dən yuxarı qiymətlənən real shift-dir."
          />
          <Quiz
            filename="predict.html"
            question="Əvvəl böyük başlıq paint olunur; yarım saniyə sonra daha kiçik paraqraf əlavə olunur. Neçə LCP entry-si gəlir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Yeni largest-contentful-paint entry-si yalnız cari namizəddən böyük nəsə paint olunanda yazılır. Paraqraf 80px-lik başlıqdan kiçikdir, ona görə h1 LCP olaraq qalır və bir entry olur."
          />
        </div>
      </Section>
    </Article>
  )
}
