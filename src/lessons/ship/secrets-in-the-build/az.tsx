import type { StepCopy } from '../../../components/LessonPlayer'
import {
  Article,
  Code,
  KeyItem,
  KeyList,
  LessonLink,
  Rules,
  Section,
  Term,
  Trap,
  Traps,
} from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Secrets baked into the build". Technical terms (build, bundle, bundler, define, secret, key,
 * environment variable, minify, source map, CDN, cache…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Ayarları oxuyan kod',
    caption:
      'Browser kodu process.env-dən API URL və API key istəyir. Server kodu kimi oxunur və AI hər ikisi üçün onu eyni cür yazır.',
  },
  {
    title: 'Build maşını hər şeyi bilir',
    caption:
      'Build işləyən yerdə environment-də public URL və iki secret var: API key və database parolu. Browser yalnız birincini görməlidir.',
  },
  {
    title: 'Browser-də process yoxdur',
    caption:
      'Olduğu kimi build olunanda kod hələ də process.env deyir. Browser-lərdə process object-i yoxdur, ona görə ilk sətir xəta atır. Səhifə sınıqdır və kimsə onu tələsik düzəltməyə qaçacaq.',
  },
  {
    title: 'Adi düzəliş',
    caption:
      'define bundler-ə deyir ki, ifadəni build zamanı dəyərlə əvəz etsin. Tələsik düzəliş process.env.X-i maşındakı hər dəyişənlə əvəz edir.',
  },
  {
    title: 'İşləyir',
    caption:
      'İndi request düzgün URL-ə gedir. Səhifə işləyir, dəyişiklik approve olunur və build hər ziyarətçiyə göndərilir.',
  },
  {
    title: 'Key fayldadır',
    caption:
      'Göndərilən kodda "sk_live_42" adi mətn kimi durur. Minify vacib heç nəyin adını dəyişmədi. Səhifəni açan hər kəs onu browser-in developer tools-unda oxuya bilər.',
  },
  {
    title: 'Bütün object',
    caption:
      'Başqa geniş yayılmış variant process.env-i bir object kimi define edir. İndi hər dəyişən göndərilir, kodun heç oxumadığı database parolu da.',
  },
  {
    title: 'Göndərilən public-dir',
    caption:
      'Bundle CDN-də, cache-lərdə və hər ziyarətçinin browser-ində olan fayldır. Sonra silmək onu geri qaytarmır: secret bir dəfə göndərilibsə, onu rotate et.',
  },
  {
    title: 'Key server-də qalsın',
    caption:
      'Düzəliş daha yaxşı define deyil. Browser sənin öz server-ini /api/orders-də çağırır, server isə request-i ötürəndə key-i öz environment-indən əlavə edir.',
  },
  {
    title: 'Nə oxuyursa, onu göndərir',
    caption:
      'Eyni qaydalar hələ də define olunub, amma browser kodu heç vaxt secret istəmir, ona görə heç biri inline olunmur. Browser kodunun oxuduğu hər dəyəri public say.',
  },
]

export const legend = [
  'işləyən build addımı',
  'server-də qalan dəyər',
  'göndərmək təhlükəsizdir',
  'bundle-dakı secret / xəta',
  'heç nə etməyən qayda',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Browser kodunun environment-i yoxdur. O, <Code>process.env.API_KEY</Code> və ya{' '}
          <Code>import.meta.env.VITE_URL</Code> deyəndə bundler <Term>ifadəni build zamanı dəyəri ilə əvəz edir</Term>,
          və dəyər istəyən hər kəsə verdiyin faylın bir hissəsinə çevrilir. Build public ayarı secret-dən ayıra bilmir:
          nə desən, onu köçürür. Ona görə browser kodunun oxuduğu hər dəyər üçün sual “gizlidirmi?” yox, “ana
          səhifəmizdə dursa olarmı?” sualıdır.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Build zamanı">
            <Code>define</Code> (esbuild, Vite, webpack-in DefinePlugin-i) build edərkən mətni dəyərlərlə əvəz edir.
            Dəyişəni sonra dəyiş, göndərilmiş bundle-da yenə köhnəsi qalır.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Adi sızma">
            browser “process is not defined” xətası atır, tələsik düzəliş isə hər dəyişəni və ya bütöv{' '}
            <Code>process.env</Code> object-ini define edir və kodun heç oxumadığı dəyərləri də göndərir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Prefiks ilə public">
            Vite yalnız <Code>VITE_</Code> dəyişənlərini, Next.js yalnız <Code>NEXT_PUBLIC_</Code> dəyişənlərini açır.
            Prefiks dəyəri təhlükəsiz etmir: onu public elan edir.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Düzəliş">
            secret yaşadığı yerdə işlədilir: browser sənin öz server-ini çağırır, server isə başqa servisi çağıranda
            key-i əlavə edir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Browser kodunun oxuduğu hər dəyər bundle-a düşür. Ona yalnız ana səhifədə çap edə biləcəyin dəyərləri ver.',
            'process.env-i heç vaxt bütöv object kimi define etmə və hər dəyişəni define etmək üçün environment üzərində dövr qurma.',
            'Public dəyişənləri framework prefiksi ilə adlandır (VITE_, NEXT_PUBLIC_), secret-ləri isə prefikssiz saxla.',
            'Secret tələb edən üçüncü tərəf API-lərini browser-dən yox, server-indən çağır.',
            'Build-dən sonra CI-da çıxışı tanınmış secret nümunələri üçün axtar (sk_live_, -----BEGIN, password=) və tapılsa build-i fail et.',
            'Secret göndərilibsə, onu rotate et. Növbəti build-dən silmək onu cache-lərdən, CDN-lərdən və kiminsə nüsxəsindən silmir.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Minify gizlətmək deyil">
            Minifier-lər string dəyərlərin yox, dəyişənlərin adını dəyişir: key adi mətn kimi qalır. Obfuscator-lar
            oxucunu yalnız yavaşladır; browser-ə onu göndərmək üçün yenə real dəyər lazımdır.
          </Trap>
          <Trap title="Source map-lər mənbəni göndərir">
            Public <Code>.map</Code> faylı adətən <Code>sourcesContent</Code>-də bütün orijinal faylları, şərhlərlə
            birlikdə saxlayır. Map-ləri serve etmək əvəzinə error tracker-ə yüklə, ya da içində nə olduğunu yoxla.
          </Trap>
          <Trap title="Ortaq config modulları">
            Server və client üçün bir <Code>config.js</Code> səliqəli görünür, amma bundler-lər hər hansı property
            işlədiləndə bütün object literal-ı saxlayır, ona görə server hissəsi də gəlir (quiz 2). Server və client
            config-ini ayrı fayllara böl.
          </Trap>
          <Trap title="Console nə göstərir">
            Build-lər real esbuild və Vite run-larıdır. Build maşınının environment-i <Code>process.env</Code> əvəzinə
            nümunədəki object-dir, “browser” isə <Code>fetch</Code>-dən başqa heç nəyi olmayan Node{' '}
            <Code>vm</Code> context-idir. Koddakı və log-lardakı secret-lər üçün Security kursundakı{' '}
            <LessonLink course="sec" slug="secrets">
              Secrets
            </LessonLink>{' '}
            dərsinə də bax.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.mjs"
            question="Bu pull request-i approve edərdinmi? Orada deyilir ki, browser-ə yalnız VITE_ dəyişənləri çatır, ona görə ödəniş key-i təhlükəsizdir. Real Vite build-ində nə var?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. Vite məhz VITE_ dəyişənlərini açır, secret-ə isə kod oxuya bilsin deyə bu prefiks verilib. Prefiks public deməkdir. DB_PASSWORD yalnız prefiksi olmadığı üçün kənarda qaldı. Key server-ə köçməlidir."
          />
          <Quiz
            filename="predict.js"
            question="Client bir ortaq config object-ini import edir və yalnız apiUrl-i oxuyur. Database parolu bundle-dadırmı?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Bəli. Tree shaking istifadə olunmayan export-ları atır, istifadə olunan object-in istifadə olunmayan property-lərini yox. Bütün literal göndərilir. Server ayarlarını client-in heç vaxt import etmədiyi modulda saxla."
          />
          <Quiz
            filename="predict.js"
            question="Test key yalnız production-dan kənarda təyin olunur. Build NODE_ENV-i production kimi define edir. Test key bundle-dadırmı?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Xeyr. define-dan sonra şərt 'production' !== 'production', yəni həmişə false olur, ona görə minifier key olan budağı silir. Buna görə NODE_ENV yoxlamaları yalnız dev üçün olan kodda təhlükəsizdir, amma yalnız build NODE_ENV-i define edib minify edəndə."
          />
        </div>
      </Section>
    </Article>
  )
}
