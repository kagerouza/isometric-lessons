import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "When not to split". Technical terms (micro-frontend, remote, host, build, deploy, runtime,
 * monorepo, package, request, export…) and code stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Eyni header, iki yolla',
    caption:
      'Bir Header.js. Header app-i onu federated remote kimi açır; mono app-i, plugin-siz adi build, həmin faylı qovluqdan import edir.',
  },
  {
    title: 'Federated: iki build, iki deploy',
    caption:
      'Host header-i URL ilə adlandırır və onu bootstrap import-u ilə runtime-da yükləyir. İki config, iki build, ikisi də işləməli olan iki server.',
  },
  {
    title: 'Bir build: qovluğu import et',
    caption:
      'mono Header.js-i path ilə import edir, monorepo və ya workspace package-i kimi. webpack onu mono-nun main.js-inə bundle edir. URL yox, runtime yox, bootstrap yox.',
  },
  {
    title: 'Hər səhifənin qiymətini say',
    caption:
      'visit səhifəni açır, server-lərin gördüyü request-ləri siyahıya alır, byte-ları toplamaq üçün hər faylı yenidən fetch edir və səhifənin nə göstərdiyini çap edir.',
  },
  {
    title: 'Federated: 5 request, 422845 byte',
    caption:
      'HTML, main.js, bootstrap chunk-ı, remoteEntry.js və Header chunk-ı. Byte-ların çoxu federation runtime-ıdır: bir dəfə main.js-də, bir dəfə remoteEntry.js-də.',
  },
  {
    title: 'Bir build: 2 request, 325 byte',
    caption:
      'Bir server-dən HTML və main.js, eyni h1. Hər ikisi minify olunmayıb; minify olunanda federated səhifə yenə təxminən 180 KB idi.',
  },
  {
    title: 'Header-in server-i çökür',
    caption:
      "stop('header') remote-u, uğursuz deploy və ya outage kimi, offline edir. mono heç vaxt :3001 ilə danışmayıb, ona görə bunu hiss etmir.",
  },
  {
    title: 'Federated səhifə boşdur',
    caption:
      'remoteEntry.js yüklənə bilmir, runtime RUNTIME-008 atır və heç nə mount olunmur. Tək build-də ola bilməyən xəta indi istifadəçilərin brauzerində baş verir.',
  },
  {
    title: 'Bölmə nə qazandırır',
    caption:
      'Əvəzində header komandası host-suz release edir: quiz 1. Hər ikisi bir komandanındırsa, bu heç nə qazandırmır, federated səhifə isə yuxarıdakı hər qiyməti saxlayır.',
  },
]

export const legend = ['indi işdədir', 'sakit duran fayl və ya ayar', 'yükləndi, ucuz yolla', 'app-lar arası keçid, əlavə qiymət, uğursuz', 'burada işlənmir']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Micro-frontend-lər sərhədi <Term>build zamanından</Term> <Term>runtime</Term>-a köçürür. Tək build-in pulsuz
          yoxladığı hər şey, import-un mövcudluğu, library-nin bir nüsxəsinin işlənməsi, birlikdə deploy olunan
          faylların uyğunluğu, brauzerin hər ziyarətdə öyrəndiyi şeyə çevrilir. Əvəzində bir şey alırsan: komanda
          səhifədəki hissəsini başqa heç kim build və deploy etmədən release edə bilər. Bir səhifəni çox komanda
          paylaşanda və bir-birini gözləyəndə bu çox dəyərlidir. Səhifə bir komandanındırsa, heç nə dəyərində deyil, hər
          qiyməti isə yenə ödəyirsən.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="Federated (bu nümunə)">
            bir h1 üçün 5 request, minify olunmadan 422845 byte (minify olunanda təxminən 180 KB); iki build, iki deploy,
            iki server; remote outage-i və ya adı dəyişmiş export səhifəni istifadəçilərin brauzerində sındırır.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Bir build">
            2 request, 325 byte; bir build, bir deploy; adı dəyişmiş export build-i dayandırır, köhnə versiya isə
            verilməyə davam edir.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Monorepo və ya package-lər">
            komandalar ayrı qovluqları, sahibləri və test-ləri saxlayır, amma səhifə bir dəfə build olunur. npm-də
            versiyalanan ortaq package arada dayanır: ayrı release-lər, build zamanı birləşir.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Yalnız federation-un verdiyi">
            header komandası saat 15:00-da göndərir və canlı səhifədə saat 15:00-da olur, host build-siz (quiz 1).
            Soruş: buna həqiqətən kiminsə ehtiyacı var?
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Bölməzdən əvvəl suallar">
        <p>
          Eyni səhifəyə bir neçə komanda release edirmi və bir ortaq release-i gözləmək onlara bu gün zərər verirmi? Hər
          hissə birlikdə dəyişməli olan parçalar yox, bütöv bir sahənin (route, kiçik müqaviləli widget) sahibi ola
          bilərmi? İndi sahib tələb edən ortaq şeylərin sahibi olacaqmı: host, paylaşılan library versiyaları, CSS
          qaydaları, cache header-ləri, error boundary-lər? Dürüst cavablar xeyirdirsə, kodu təşkil et: komanda başına
          qovluqları, code owner-ləri və qovluq başına test-ləri olan monorepo müstəqilliyin çoxunu review prosesində
          verir, heç bir xətanı brauzerə köçürmədən. Sonra həqiqi çıxmış xətlər boyunca həmişə bölə bilərsən;
          remote-ları geri birləşdirmək daha çətindir.{' '}
          <LessonLink course="mfe" slug="what-is-a-microfrontend">
            İlk dərs
          </LessonLink>{' '}
          qazancı göstərir; bu bölmənin qalanı isə hesabı.
        </p>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Koda görə yox, komandaya görə böl: öz qrafiki ilə release edən hər komandaya bir remote.',
            'Səhifə bir komandanındırsa, bir build saxla: qovluqlar, package-lər və ya monorepo.',
            'Bütün qiyməti say: request-lər, byte-lar, build-lər, server-lər və runtime-a köçən xətalar.',
            'Çox kiçik remote-lar əvəzinə kiçik müqaviləli daha az, daha böyük remote-lara üstünlük ver.',
            'İlk remote göndərilməzdən əvvəl host-un, paylaşılan versiyaların və müqavilələrin sahibini yaz.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyər tələlər">
        <Traps>
          <Trap title="Federation kod paylaşma aləti deyil">
            “Kodu paylaşmaq” üçün helper-i və ya design-system button-unu remote kimi açmaq hər səhifəni runtime-da başqa
            server-dən asılı edir. Kodu package-lərlə paylaş; komandanın sahib olduğu məhsul hissələrini federate et.
          </Trap>
          <Trap title="Müstəqil deploy-lar yenə bağlı ola bilər">
            Remote dəyişəndə host da dəyişməlidirsə, çünki müqavilə dəyişir və ya versiyalar uyğun gəlməlidir, komandalar
            müstəqil deyil: indi bir build-də yox, şəbəkə üzərindən birlikdə release edirlər.
          </Trap>
          <Trap title="Console nəyi göstərir">
            Real webpack 5 və <Code>@module-federation/enhanced</Code>, minify olunmadan build olunub (checker-in
            default-u); host :3000-də, header :3001-də, mono :3002-də, headless Edge-də açılır. <Code>mono</Code>
            header-in faylını path ilə import edən plugin-siz adi webpack build-idir, monorepo kimi. Byte-lar səhifənin
            istədiyi hər faylı yenidən fetch etməklə sayılır. <Code>stop('header')</Code> outage kimi header-in server-ini
            bağlayır.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Header komandası v2-ni deploy edir. Host-u da, mono-nu da heç kim yenidən build etmir. Hər səhifə nə göstərir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Host header-i runtime-da yükləyir, ona görə dərhal v2 göstərir. mono header-i öz build-inə kopyalayıb və mono yenidən build və redeploy olunana qədər köhnəsini göstərir. Bölmənin qazandırdığı yeganə şey budur."
          />
          <Quiz
            filename="predict.js"
            question="Header komandası mount-un adını render edir və deploy edir. mono da yenidən build olunur. Hər səhifəyə nə olur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Bir build sınmış müqaviləni build zamanı tutur: mono-nun build-i uğursuz olur və son yaxşı versiyası verilməyə davam edir. Federated host bunu brauzer işlədənə qədər bilə bilməz, ona görə xətanı istifadəçiləri alır."
          />
          <Quiz
            filename="predict.js"
            question="Bu PR-ı təsdiqləyərdinmi? Bütün mağaza bir komandanındır; PR sürət üçün header-i remote-a köçürür."
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Xeyr. Federated səhifə eyni header üçün bir build-dəki 2 request və 325 byte-a qarşı 5 request və 422845 byte edir və səhifəni çökdürə bilən server əlavə edir. Bir komanda ilə açılacaq release yoxdur."
          />
        </div>
      </Section>
    </Article>
  )
}
