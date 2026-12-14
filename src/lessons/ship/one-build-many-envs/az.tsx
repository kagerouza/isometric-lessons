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
 * Azerbaijani copy for "One build, many environments". Technical terms (build, bundle, artifact, hash, define,
 * config, deploy, pipeline, staging, production, QA, cache…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Kodun lazım olan URL',
    caption:
      'App öz API-sini API_URL ilə çağırır. Staging və production fərqli API-lərdən istifadə edir, ona görə nəsə koda düzgün URL-i qoymalıdır.',
  },
  {
    title: 'Hər environment üçün build',
    caption:
      'Adi cavab: build zamanı API_URL-i define et, bir dəfə staging URL-i ilə, bir dəfə production URL-i ilə. Pipeline-ın hər mərhələsi öz build-ini edir.',
  },
  {
    title: 'İki build, iki fayl',
    caption:
      'Hash-lər fərqlidir, deməli bunlar fərqli fayllardır. Staging-də nə test olunubsa olsun, production heç bir test-in işlətmədiyi build alır.',
  },
  {
    title: 'URL fayldadır',
    caption:
      'esbuild API_URL-i əvəz etdi və string-ləri birləşdirdi. Staging ünvanı indi bundle-ın içində adi mətndir; faylın kənarındakı heç nə onu dəyişə bilməz.',
  },
  {
    title: 'Test olunanı promote et',
    caption:
      'Ona görə komanda ehtiyatlı addım atır: QA-nın staging-də approve etdiyi faylları olduğu kimi release edir. Deploy build 31d6d836-nı production-a köçürür.',
  },
  {
    title: 'Production staging-i çağırır',
    caption:
      'Əsl müştərilər indi sifarişləri staging API-yə göndərir. Production üçün yenidən build test olunmamış fayl göndərir, promote isə səhv URL. Build-time ayarları yaxşı seçim qoymur.',
  },
  {
    title: 'Bir build, URL-siz',
    caption:
      'Düzəliş URL-i build-dən kənarda saxlayır. Bundle işləyəndə window.__CONFIG__.apiUrl-i oxuyur, ona görə bir fayl istənilən environment-ə xidmət edə bilər.',
  },
  {
    title: 'Ayarlar server-dən',
    caption:
      'Hər environment-in server-i bundle-dan əvvəl kiçik /config.js göndərir. O, kiçik object qoyan bir sətirdir, build olmadan dəyişir və heç vaxt secret saxlamamalıdır.',
  },
  {
    title: 'Staging-də eyni fayl',
    caption:
      'Staging build 100aad23-ü öz config-i ilə göndərir və request staging API-yə gedir. QA məhz bu faylı test edir.',
  },
  {
    title: 'Production-da eyni fayl',
    caption:
      'Production eyni hash-i öz config-i ilə göndərir və sifarişlər əsl API-yə gedir. Test olunan şey bayt-bayt göndərilən şeydir.',
  },
]

export const legend = [
  'işləyən build və ya deploy addımı',
  'source, ayarlar, hazır fayl',
  'test olunmuş fayl, düzgün API',
  'içinə bişirilmiş URL / səhv API',
  'heç kimin göndərmədiyi build',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Build source-u fayllara çevirir və onun oxuduğu hər şey bu faylların bir hissəsi olur. API URL build zamanı
          daxil olursa, <Term>hər environment üçün bir artifact</Term> yaranır və iki pis release arasında seçməli
          olursan: production üçün yenidən build edib heç kimin test etmədiyi faylları göndərmək, ya da test olunmuş
          faylları promote edib staging-in URL-ini göndərmək. Bunun əvəzinə ayarları build-dən kənarda saxla. Onda bir
          artifact, bir hash ilə, staging-dən production-a dəyişmədən keçir və hər environment başlayanda ona hər şeyin
          harada olduğunu deyir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="İçinə bişirilmiş">
            browser kodunda <Code>define</Code>, <Code>import.meta.env</Code> və <Code>process.env.X</Code> build
            zamanı əvəz olunur. Bundan sonra dəyər bundle-da string literal-dır.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Bir dəfə build">
            pipeline bir artifact (bundle, container image) build edir, onun hash-ini yazır və sonrakı hər mərhələ eyni
            hash-i deploy edir.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Run-time config">
            server ayarları səhifə ilə göndərir: <Code>window.__CONFIG__</Code>-u qoyan kiçik{' '}
            <Code>/config.js</Code>, app-in əvvəlcə fetch etdiyi <Code>config.json</Code> və ya HTML-dəki dəyərlər.
            Server-də bu, process-in başladığı environment-dir.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Promotion">
            artifact-ı növbəti environment-ə keçirmək eyni hash-in başqa config ilə deploy-udur, heç vaxt yeni build
            deyil.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Hər commit üçün bir dəfə build et. Artifact-ı hash-i ilə tag et və həmin tag-ı hər environment-ə deploy et.',
            'URL-ləri, feature switch-ləri və tenant adlarını build-dən kənarda saxla; onları start-da və ya page load-da yüklə.',
            'Browser üçün run-time config public-dir. Ora yalnız homepage-də çap edəcəyin dəyərləri qoy.',
            'Config-i app başlayanda yoxla və dəyər yoxdursa açıq-aşkar uğursuz ol (quiz 2).',
            'Deploy olunmuş hash-i görünən et (header, /version) ki, production-ın staging-in test etdiyini işlətdiyini sübut edə biləsən.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Build-time dəyərlərlə “bir dəfə build”">
            CI URL-i define edirsə, CI-da bir dəfə build etmək kömək etmir: onda hər environment CI-ın dəyərini alır və
            staging production-a qarşı test edir (quiz 1).
          </Trap>
          <Trap title="Config-in cache olunması">
            <Code>/config.js</Code> hash-li bundle kimi cache olunmamalıdır, yoxsa ayar dəyişikliyi hər cache-in vaxtı
            bitənə qədər gözləyir. Onu qısa və ya no-cache policy ilə göndər (bax:{' '}
            <LessonLink course="web" slug="caching">
              Caching
            </LessonLink>
            ).
          </Trap>
          <Trap title="Build-time-da qalan">
            Dead code-un silinməsi dəyəri build zamanı tələb edir: run-time <Code>debug</Code> flag-ı debug kodunu
            bundle-da saxlayır (quiz 3). Feature-lər üçün bu normaldır; secret-lər və ya yalnız admin üçün kod üçün yox.
          </Trap>
          <Trap title="Console nəyi göstərir">
            Build-lər və hash-lər əsl esbuild output-udur. Browser <Code>fetch</Code> və <Code>window</Code> olan Node{' '}
            <Code>vm</Code> context-idir, <Code>window.__CONFIG__</Code> kimi ötürülən object isə hər server-in{' '}
            <Code>/config.js</Code>-inin qoyacağı şeyi əvəz edir. Secret-lər heç bir config-ə aid deyil; bax:{' '}
            <LessonLink course="ship" slug="secrets-in-the-build">
              Secrets baked into the build
            </LessonLink>
            .
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bu pipeline dəyişikliyini approve edərdinmi? CI-da bir dəfə build edir və eyni faylları staging-ə və production-a deploy edir. CI-da production ayarları var. QA-nın test sifarişi hara gedir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. Bir dəfə build etmək düzgündür, amma URL hələ də build zamanı define olunur, ona görə staging production API-si ilə işləyir və QA-nın test sifarişləri əsl sifarişlərdir. URL-i build-dən çıxar və environment-ə görə göndər."
          />
          <Quiz
            filename="predict.js"
            question="Bundle window.__CONFIG__-u oxuyur, amma yeni production server-i /config.js-i göndərməyi unudub. Səhifə işləyəndə nə olur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Bundle ilk oxunuşda crash olur: __CONFIG__ undefined-dır. Run-time config xətanı build-dən səhifəyə keçirir, ona görə onu app başlayanda yoxla, aydın xəta göstər və /config.js-i deploy-un smoke test-inə əlavə et."
          />
          <Quiz
            filename="predict.js"
            question="false qoyulmuş build-time flag arxasında debug panel və eyni panel run-time flag arxasında. Panel-in kodu hər bundle-dadırmı?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Build-time constant ilə minifier if (false) görür və branch-i atır. Run-time flag ilə dəyəri bilə bilmir, ona görə kod göndərilir və onu yalnız yoxlama gizlədir. Göndərilməməli kod üçün build time, ayarlar üçün run time istifadə et."
          />
        </div>
      </Section>
    </Article>
  )
}
