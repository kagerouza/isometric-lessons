import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Deploys and caching". Technical terms (remote, host, deploy, redeploy, chunk, cache, header,
 * max-age, no-cache, content hash, ETag…) and code stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Chunk adlarında hash var',
    caption:
      "chunkFilename: '[contenthash].js' hər chunk-ı məzmununa görə adlandırır. Kodu dəyiş, ad da dəyişsin; ona görə brauzer chunk-ı həmişəlik cache edə bilər.",
  },
  {
    title: 'Entry bir saatlıq cache olunur',
    caption:
      'remoteEntry.js hər deploy-da eyni adı saxlayır, server isə brauzerlərə onu bir saat saxlamağı deyir. Bug elə bu bir header-dədir.',
  },
  {
    title: 'İlk ziyarət: səhifə v1 göstərir',
    caption:
      'Səhifə main.js-i, sonra v1 chunk-ını hash-i ilə adlandıran remoteEntry.js-i, sonra həmin chunk-ı yükləyir. Brauzer entry-ni HTTP cache-ində saxlayır.',
  },
  {
    title: 'Cart komandası redeploy edir',
    caption:
      'Cart.js dəyişir və cart app-i yenidən build olunur. Yeni remoteEntry.js yeni chunk-ı adlandırır, build isə dist-i təmizləyir, ona görə v1 chunk-ı server-dən silinir.',
  },
  {
    title: 'Bir fayl yoxa çıxıb',
    caption:
      'Əvvəlki və sonrakı fayl siyahılarını müqayisə et: düz bir ad itib, köhnə chunk. remoteEntry.js adını saxladı; yalnız məzmunu dəyişdi.',
  },
  {
    title: 'Reload cache-inə güvənir',
    caption:
      'İstifadəçi reload edir. Entry bu brauzer üçün hələ təzədir, ona görə Edge onu cache-dən götürür və server-dən heç soruşmur. Köhnə entry hələ də v1 chunk-ına işarə edir.',
  },
  {
    title: '404 və ChunkLoadError',
    caption:
      'Server log-unda entry üçün request yoxdur, bir 404 var: köhnə chunk. webpack-in runtime-ı uğursuz yükləməni ChunkLoadError-a çevirir və ona ehtiyacı olan import reject olunur.',
  },
  {
    title: 'Səhifə boşdur',
    caption:
      'Heç nə mount olunmur. Cache-ində entry olan hər istifadəçi vaxtı bitənə qədər, ən pis halda bir saat, bunu görür. Heç gəlməyənlər və ya nüsxəsi köhnələnlər qaydasındadır, ona görə bunu təkrarlamaq çətindir.',
  },
  {
    title: 'Düzəliş: ada görə cache et',
    caption:
      'remoteEntry.js-ə no-cache ver ki, hər yükləmədə yoxlanılsın, hash-li chunk-lara isə max-age=31536000, immutable. Onda yeni entry heç bir brauzerdə olmayan yeni chunk-ı adlandırır. Quiz 1 bunu işlədir.',
  },
]

export const legend = ['indi işdədir', 'sakit duran fayl və ya ayar', 'yükləndi, təzədir, düzəliş', 'köhnəlib, çox uzun cache olunub, uğursuz', 'deploy olunub, heç istənməyib']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Remote iki növ fayldır. <Code>remoteEntry.js</Code>-in <Term>sabit adı</Term> var, çünki host-lar ona işarə
          edir, məzmunu isə hər deploy-da dəyişir: o, remote-un mündəricatıdır. Onun siyahıya aldığı chunk-ların{' '}
          <Term>content hash-li adları</Term> var, ona görə ad heç vaxt mənasını dəyişmir: yeni kod yeni ad alır. Hər
          növü adının vəd etdiyinə görə cache et. Sabit ad hər dəfə yoxlanmalıdır; hash-li ad həmişəlik saxlanıla bilər.
          Bunu tərsinə et, brauzer server-in artıq sildiyi fayllar üçün mündəricat saxlayacaq.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="Uzun cache olunan entry">
            brauzer köhnə entry-ni saxlayır, o da chunk-ları köhnə hash-lərlə adlandırır. Onları silən deploy-dan sonra:
            404, <Code>ChunkLoadError</Code>, heç nə mount olunmur, həmin nüsxəsi olan hər istifadəçi üçün.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="no-cache entry">
            brauzer onu saxlaya bilər, amma işlətməzdən əvvəl server-dən soruşmalıdır. ETag ilə heç nə dəyişməyəndə
            cavab kiçik <Code>304</Code>-dür; deploy-dan sonra isə yeni entry.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Hash-li chunk-lar, immutable">
            <Code>max-age=31536000, immutable</Code>: chunk-ın adı məzmunu ilə dəyişir, ona görə cache-dəki nüsxə heç
            vaxt səhv olmur və təkrar ziyarətlər yalnız dəyişəni fetch edir.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Sabit chunk adları, uzun cache">
            entry təzədir, amma adlandırdığı chunk cache-dəki köhnəsidir: səhifə səssizcə köhnə kodu işlədir, fərq
            ediləcək xəta yoxdur (quiz 3).
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Niyə micro-frontend-lərdə daha ağrılıdır">
        <p>
          Tək app öz HTML-ini, entry-sini və chunk-larını birlikdə deploy edir, HTML-i də adətən cache olunmur, ona görə
          reload uyğun dəst alır. Federation-da host-un səhifəsi və remote-un entry-si fərqli komandaların, fərqli
          header-li fərqli fayllarıdır və remote-un necə verildiyində host-un sözü keçmir. Remote istənilən dəqiqə deploy
          ola bilər, istifadəçilərin səhifəsi açıq olanda da: köhnə entry-ni yükləmiş və chunk-ı sonra lazy istəyən tab
          heç bir caching olmadan da eyni 404-ə düşür. İki vərdiş hər iki halı örtür: əvvəlki deploy-un chunk-larını
          bir müddət server-də saxla (yeni faylları yüklə, bucket-i silmə) və remote yükləmələrini retry edə və ya
          reload təklif edə bilən error boundary-yə bük.{' '}
          <LessonLink course="web" slug="caching">
            Caching dərsi
          </LessonLink>{' '}
          header-ləri izah edir,{' '}
          <LessonLink course="ship" slug="stale-clients">
            stale clients
          </LessonLink>{' '}
          isə açıq tab-ları olan istənilən app üçün eyni problemi.
        </p>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'remoteEntry.js-i (və mf-manifest.json-u) no-cache və ya saniyələrlə ölçülən max-age ilə ver, heç vaxt dəqiqə və ya saat yox.',
            'Chunk-ları [contenthash] ilə adlandır və max-age=31536000, immutable ilə ver.',
            'Məzmunu dəyişəndə adı eyni qalan faylı heç vaxt uzun cache etmə.',
            'Əvvəlki deploy-un chunk-larını ən azı səhifənin açıq qala biləcəyi qədər saxla.',
            'Remote-un yüklənməməsini gözlənilən hal kimi qəbul et: error boundary, retry və ya reload təklifi.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyər tələlər">
        <Traps>
          <Trap title="Header-i düzəltmək cache-dəki nüsxələrə çatmır">
            Entry-ni bir saatlıq saxlayan brauzer server indi nə desə də, bir saat ərzində yenidən soruşmayacaq. Quiz 2
            header-i deploy-dan əvvəl dəyişir və səhifə yenə sınır. Uzun max-age göndərmisənsə, köhnə nüsxələrin vaxtı
            bitənə qədər təhlükəsiz çıxış yolu yeni entry URL-i (və ya köhnə chunk-ları saxlamaq)-dır.
          </Trap>
          <Trap title="Yalnız bəzi istifadəçilərdə sınır">
            Yeni gələnlər və nüsxəsinin vaxtı bitənlər uyğun dəst alır və v2 görür. Yalnız cache-ində entry olanlar sınır,
            ona görə bug təsadüfi görünür və yeni private window-da təkrarlanmır.
          </Trap>
          <Trap title="Console nəyi göstərir">
            Real webpack 5 və <Code>@module-federation/enhanced</Code>, hər app öz port-unda, real HTTP cache-i olan
            headless Edge-də açılır. Checker-in server-ləri <Code>cache()</Code> header qoymayanda <Code>no-store</Code>{' '}
            göndərir və ETag göndərmir, ona görə burada <Code>no-cache</Code> hər dəfə tam yükləmə deməkdir. Redeploy{' '}
            <Code>write()</Code> və <Code>build('cart')</Code>-dır; build <Code>dist</Code>-i təmizləyir, qovluğu əvəz
            edən deploy kimi. Edge-də adi reload cache-dəki entry-ni yoxlamadı: server log-unda onun üçün request yox idi.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Entry no-cache-dir, hash-li chunk-lar bir il cache olunur. Redeploy-dan sonra reload nəyi fetch edir və nə göstərir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Brauzer remoteEntry.js-i yenidən soruşmalıdır, yenisini alır, o da v2 chunk-ını adlandırır: brauzerin heç vaxt cache etmədiyi ad. Səhifə v2 göstərir."
          />
          <Quiz
            filename="predict.js"
            question="Entry bir saatlıq cache olunmuşdu. Ops onu no-cache edir, sonra komanda deploy edir. Açıq tab reload-da nə alır?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Brauzerdə artıq bir saat ömrü olan entry var, ona görə heç soruşmur və yeni header-i görmür. Köhnə entry əvvəlki kimi silinmiş chunk-ı istəyir."
          />
          <Quiz
            filename="predict.js"
            question="Bu PR-ı təsdiqləyərdinmi? O, chunk adlarından content hash-ləri çıxarır. Entry no-cache, .js bir il cache olunur. Deploy-dan sonra nə görünür?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Xeyr. Entry təzədir, amma əvvəlki eyni chunk faylını adlandırır, brauzer də onu bir il saxlayır, ona görə səhifə xətasız v1 işlədir. Uzun caching-i təhlükəsiz edən hash-li adlardır."
          />
        </div>
      </Section>
    </Article>
  )
}
