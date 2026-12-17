import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "What it costs". Technical terms (remote, host, build, chunk, shared, runtime, waterfall, round
 * trip, preload, request…) and code stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Remote içəridə React işlədir',
    caption:
      'Reviews.jsx React ilə render edir, amma müqaviləsi yenə mount(el)-dir: host-un bunu bilməsinə ehtiyac yoxdur. webpack react və react-dom-u reviews build-inə bundle edir.',
  },
  {
    title: 'Heç nə paylaşılmır',
    caption:
      'Heç bir config-də shared açarı yoxdur. Hər build öz-özlüyündə tamdır, ona görə host da öz React-ini bundle edir. İki build, iki nüsxə, ikisi də işləyir.',
  },
  {
    title: 'Host öz React-i ilə render edir',
    caption:
      'Host h1-ini öz createRoot-u ilə çəkir, sonra reviews-a mount olunmaq üçün section verir. Səhifə işləyir: root-lar ayrıdır, ona görə iki React heç görüşmür.',
  },
  {
    title: 'Səhifə yüklənir',
    caption:
      'open() səhifəni yükləyir və sakitləşməsini gözləyir. Sonra requests() iki server-in göndərdiyi hər faylı istənildiyi sıra ilə siyahıya alır.',
  },
  {
    title: 'Round trip-lərdən waterfall',
    caption:
      'HTML main.js-i adlandırır; main.js 903.js və remoteEntry.js-i birlikdə istəyir; Reviews chunk-ının harada olduğunu yalnız entry deyə bilər. Dörd round trip, hər biri əvvəlkini gözləyir.',
  },
  {
    title: 'Gələni ölç',
    caption:
      'Driver hər faylı Node-dan yenidən fetch edir, uzunluğunu toplayır və içində React-in production build-i, react.production.js olub-olmadığını yoxlayır.',
  },
  {
    title: 'React-in iki nüsxəsi',
    caption:
      'Host-un 903.js-i və reviews-un chunk-ı hər biri bütöv React və ReactDOM saxlayır. Burada bu yalnız byte-lara başa gəlir; ikisi arasında paylaşılan hook-larda isə onları sındırır.',
  },
  {
    title: 'Bir h1 və bir sətir üçün 1714 KB',
    caption:
      'Minify olunmayıb, ona görə rəqəm böyükdür, amma forma qalır: hər biri bütöv React və ReactDOM olan təxminən 650 KB-lıq iki chunk və iki dəfə federation runtime-ı, main.js-də və remoteEntry.js-də.',
  },
  {
    title: 'Import-un adı ilə paylaş',
    caption:
      "Hər iki config-ə shared: ['react', 'react-dom/client'] əlavə et, səhifə bir nüsxə yükləyir: 1074 KB (quiz 1). Açar import-a dəqiq uymalıdır; quiz 3 niyəsini göstərir.",
  },
]

export const legend = ['indi işdədir', 'sakit duran fayl və ya ayar', 'yükləndi, bir dəfə paylaşıldı', 'təkrarlanıb, gözləyən round trip', 'build olunub, heç yüklənmir']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Tək build səhifədəki hər module-u bilir: hər library-ni bir dəfə bundle edir və ilk ekrana lazım olan hər şeyi
          HTML-in birbaşa adlandırdığı fayllara qoya bilir. Federated səhifə bundan iki yolla imtina edir. Hər build
          öz-özlüyündə tamdır, ona görə hər iki tərəf paylaşmağa razılaşmasa, library-lər <Term>təkrarlanır</Term>. Host
          remote-un fayl adlarını onun entry-sini oxuyana qədər bilə bilməz, ona görə yükləmə <Term>waterfall</Term>-a
          çevrilir: hər addım əvvəlkini gözləyir. Hər iki qiymət sürətli laptop-da görünmür, telefonda isə aydın görünür.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="Təkrarlanan library-lər">
            <Code>shared</Code> yoxdur: hər remote öz React-ini göndərir (burada minify olunmamış ~650 KB-lıq iki chunk).
            Nüsxələr görüşməsə səhifə işləyir, amma hər biri üçün ödəyir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Paylaşılan">
            hər iki tərəf package-i <Code>shared</Code> altında sadalayır və runtime səhifə üçün bir nüsxə yükləyir. Açar
            import-a dəqiq uyur: <Code>react-dom/client</Code> <Code>react-dom</Code> deyil.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Waterfall">
            HTML → <Code>main.js</Code> → <Code>remoteEntry.js</Code> (host-un öz chunk-ı ilə yanaşı) → açılan chunk →
            onun paylaşılan asılılıqları. Hər ox istifadəçinin şəbəkəsində tam round trip-dir.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Hər build-də runtime">
            federation runtime-ı host-un <Code>main.js</Code>-ində və yenə hər <Code>remoteEntry.js</Code>-də olur:
            burada hər biri minify olunmadan təxminən 206 KB.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Ucuzlaşdırmaq">
        <p>
          Böyük framework package-lərini paylaş, həm də kodunun import etdiyi adlarla paylaş (quiz 3 klassik səhvdir).
          Siyahını qısa saxla: hər paylaşılan package ayrıca request və versiya yoxlaması olur, ona görə kiçik helper-i
          paylaşmaq onu kopyalamaqdan baha başa gəlir. Waterfall-ı entry-ni erkən başlatmaqla qısalt: host-un HTML-ində
          hər <Code>remoteEntry.js</Code> üçün <Code>&lt;link rel="preload" as="script"&gt;</Code> brauzerə onu{' '}
          <Code>main.js</Code> ilə paralel fetch etməyə imkan verir, federation runtime-ının isə növbəti ekrana lazım
          olacaq remote-lar üçün <Code>preloadRemote</Code> API-si var. İlk ekranın göstərmədiyi remote-ları o paint
          olunandan sonra lazy yüklə. Sonra production build-lərdə ölç:{' '}
          <LessonLink course="web" slug="web-vitals">
            Web Vitals dərsi
          </LessonLink>{' '}
          nəyə baxmağı göstərir,{' '}
          <LessonLink course="mfe" slug="shared-singletons">
            React-in iki nüsxəsi
          </LessonLink>{' '}
          isə nüsxələrin görüşməsini göstərir, bu byte-lardan da pisdir.
        </p>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Framework-ü (react, react-dom/client, router) hər iki tərəfdə paylaş; kiçik helper-ləri isə kopyala.',
            'Shared açarlarını kodunun işlətdiyi dəqiq import path-lərinə, subpath-lər daxil, uyğunlaşdır.',
            'Request-ləri və byte-ları app-a görə yox, bütün səhifə üçün say: hər komandanın build-i tək-tək kiçik görünür.',
            'İlk ekrandakı remote-lar üçün remoteEntry.js-i preload et; qalanını o paint olunandan sonra lazy yüklə.',
            'Runtime-ı büdcəyə daxil et: hər remote öz nüsxəsi olan bir entry faylı əlavə edir.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyər tələlər">
        <Traps>
          <Trap title="Paylaşma hər iki tərəfdə elan olunmalıdır">
            React-i <Code>shared</Code> altında yalnız host sadalayırsa, öz nüsxəsini bundle etmiş remote üçün heç nə
            dəyişmir: quiz 2 yenə iki nüsxə yükləyir. Paylaşma danışıqdır və iştirak etməyən remote öz nüsxəsini saxlayır.
          </Trap>
          <Trap title="Paylaşma request əlavə edir">
            React paylaşılanda səhifə React və ReactDOM-u öz ayrıca iki chunk-ı kimi yüklədi, iki request artıq, runtime isə
            onları yalnız entry-ləri oxuyandan sonra istəyə bilir. Byte-lar üçdə bir azalır; round trip-lər yox.
          </Trap>
          <Trap title="Console nəyi göstərir">
            Real webpack 5 və <Code>@module-federation/enhanced</Code>, minify olunmadan build olunub (checker-in default-u,
            kod oxunaqlı qalsın deyə). Minify olunanda When not to split dərsindəki federated header səhifəsi yenə
            təxminən 180 KB idi, eyni kod bir build-də isə 1 KB-dan xeyli az. <Code>run.js</Code> səhifənin istədiyi hər
            faylı yenidən fetch edib uzunluğunu toplayır; React nüsxəsi içində <Code>react.production</Code> olan fayldır.
            Request sırası server-lərin gördüyü sıradır; hansı request-lərin paralel getdiyini göstərən timing-lər dərs
            yazılarkən səhifədən oxunub.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="İndi hər iki tərəf react və react-dom/client-i paylaşır. React-in neçə nüsxəsi yüklənir və neçə KB?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Bir nüsxə: runtime hər paylaşılan package üçün bir provider seçir və hər iki app onu işlədir. Səhifə 1714 KB-dan 1074 KB-a düşür, bir ReactDOM azdır."
          />
          <Quiz
            filename="predict.js"
            question="shared-i yalnız host sadalayır. Reviews config-i dəyişməyib. React-in neçə nüsxəsi yüklənir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="İki. Reviews build-i runtime-dan React istəməyib; öz chunk-ına bundle olunmuş nüsxəni işlədir. Paylaşma yalnız hər ikisi elan edən app-lar arasında işləyir."
          />
          <Quiz
            filename="predict.js"
            question="Bu PR-ı təsdiqləyərdinmi? Hər iki tərəf react və react-dom-u paylaşır. Səhifə nə yükləyir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Xeyr. Kod react-dom/client-i import edir, shared açarı isə yalnız həmin dəqiq request-ə (və ya / ilə bitən açara) uyur. React paylaşılır, amma hər tərəf yenə öz ReactDOM client-ini bundle edir: 1697 KB, demək olar heç nə qənaət olunmayıb."
          />
        </div>
      </Section>
    </Article>
  )
}
