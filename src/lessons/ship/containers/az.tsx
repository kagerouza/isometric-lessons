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
import { DOCKERFILE } from './steps'

/*
 * Azerbaijani copy for "Container images and layers". Technical terms (image, layer, Dockerfile, cache, build, stage,
 * hash, token, secret, registry, commit, devDependencies…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Layer-in id-si hash-dir',
    caption:
      'Docker image-i Dockerfile-ın sətirlərini bir-bir işlədərək qurur və hər sətir bir layer olur. Bu modeldə layer-in id-si parent-in id-sini, sətri və köçürdüyü baytları hash edir. Eyni giriş, eyni id: təkrar istifadə et.',
  },
  {
    title: 'İlk build hər şeyi işlədir',
    caption:
      'Cache boşdur, ona görə hər sətir yeni layer qurur: npm ci asılılıqları quraşdırır, npm run build kompilyasiya edir. Yalnız RUN sətirləri çap olunur, çünki yavaş hissə onlardır.',
  },
  {
    title: 'Kodun bir sətri dəyişir',
    caption:
      'app.js dəyişdi, ona görə COPY . . fərqli baytları hash edir və yeni id alır. Ondan sonrakı hər layer-in parent-i yenidir, ona görə npm ci tam eyni asılılıqları yenidən quraşdırır. Hər commit-də.',
  },
  {
    title: 'Əvvəlcə manifest-i köçür',
    caption:
      'Adi düzəliş: yalnız package.json-u və lockfile-ı köçür, quraşdır, qalanını sonra köçür. Bu Dockerfile-ın ilk build-i hər şeyi bir dəfə işlədir; FROM node:20 artıq cache-dədir.',
  },
  {
    title: 'Kod dəyişikliyi npm ci-ı saxlayır',
    caption:
      'app.js-də eyni dəyişiklik. npm ci layer-inin girişləri parent-i və manifest-dir, heç biri dəyişməyib, ona görə təkrar istifadə olunur. Yalnız COPY . . və build yenidən işləyir.',
  },
  {
    title: 'Göndərilən üçün ikinci stage',
    caption:
      'Image hələ də kompilyatorları ilə bütöv node:20 base-ini, bütün devDependencies-i və mənbə kodunu daşıyır. İkinci stage node:20-slim-dən başlayır, production asılılıqlarını quraşdırır və yalnız hazır dist-i köçürür.',
  },
  {
    title: 'Göndərilən image kiçikdir',
    caption:
      'Image yalnız son stage-dən yaranır. Build stage-in 1290 MB-ı build maşınında qalır; push və pull etdiyin 230 MB-dır, kompilyatorsuz, devDependencies-siz və mənbə kodsuz.',
  },
  {
    title: 'Token-i sonra sil',
    caption:
      'COPY . . .npmrc-ni, yəni private registry token-ini də köçürdü. Sonrakı sətir onu silir və fayl image-in fayl sistemindən yox olur. Ondan yuxarıdakı hər şey cache-dən gəldi.',
  },
  {
    title: 'Hələ də 4-cü layer-dədir',
    caption:
      'Layer öz sətrinin dəyişdirdiyi şeylərin saxlanmış arxividir. rm faylı gizlədən altıncı layer əlavə edir; 4-cü layer onu hələ də saxlayır. Image-i pull edə bilən hər kəs o layer-i açıb token-i oxuya bilər.',
  },
  {
    title: 'Heç bir layer-ə buraxma',
    caption:
      'Düzəliş onu kənarda saxlamaqdır: .npmrc-ni .dockerignore-a yaz, token-i isə npm ci-a RUN --mount=type=secret ilə ver, o yalnız həmin sətir işləyərkən mövcuddur. Slim stage onu ümumiyyətlə köçürməyib.',
  },
]

export const legend = [
  'indi qurulan layer',
  'saxlanan fayl və ya image',
  'cache-dən təkrar istifadə / göndərmək təhlükəsizdir',
  'boşuna yenidən qurulan / sızan secret',
  'boşda, hələ qurulmayıb',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Image <Term>layer-lərdən ibarət yığındır</Term>: fayl sistemini dəyişən hər Dockerfile sətri üçün bir layer,
          hər biri o sətrin dəyişdirdiklərinin saxlanmış arxivi. Builder layer-i girişləri əvvəlki build-dəkinə uyğun
          gələndə təkrar istifadə edir: eyni parent layer, eyni sətir və <Code>COPY</Code> üçün eyni fayl məzmunu.
          Girişi fərqli olan ilk sətir yenidən qurulur, ondan sonrakı <Term>hər sətir də</Term>, çünki onların
          parent-i dəyişib. Ona görə Dockerfile nəyin nə qədər tez dəyişdiyinə görə düzülür, göndərilən isə yalnız son
          stage-dir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-micro" name="Cache hit">
            eyni parent, eyni sətir, eyni köçürülən baytlar. <Code>RUN</Code> sətrinin açarı yalnız mətnidir: builder
            bilmir ki, <Code>npm ci</Code> bu gün başqa şey yükləyərdi.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Sıra">
            base image, sistem paketləri, manifest və lockfile, quraşdırma, sonra mənbə kodu və build. Onda kod
            dəyişikliyi yalnız son iki sətri yenidən işlədir.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Stage-lər">
            <Code>FROM … AS build</Code> ağır işi görür; son <Code>FROM</Code> təmiz başlayır və yalnız{' '}
            <Code>COPY --from=build</Code> ilə adını çəkdiyini götürür. Kompilyatorlar, devDependencies və mənbə kodu
            geridə qalır.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Layer-lər hər şeyi saxlayır">
            sonrakı sətirdəki <Code>rm</Code> faylı gizlədən layer əlavə edir. Əvvəlki layer onu hələ də saxlayır və
            image-i pull edən hər kəs onu aça bilər (<Code>docker save</Code>, sonra untar).
          </KeyItem>
        </KeyList>
        <p>Modelin təmsil etdiyi real Dockerfile:</p>
        <pre className="overflow-x-auto rounded-lg bg-surface-2 p-4 font-mono text-[0.85em] leading-relaxed text-ink">
          {DOCKERFILE}
        </pre>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'package.json-u və lockfile-ı köçür, quraşdır, mənbə kodunu yalnız ondan sonra köçür.',
            '.git, .env, .npmrc və node_modules olan .dockerignore saxla: kiçik context, sabit cache və COPY . . ilə köçən heç bir secret.',
            'Bir stage-də build et, yalnız nəticəni köçürüb production asılılıqlarını quraşdıran slim stage-dən göndər.',
            'Build secret-lərini RUN --mount=type=secret ilə ver. Onları heç vaxt COPY etmə, ARG və ya ENV kimi də vermə: bunlar image-də saxlanır.',
            'Hər commit-də dəyişən sətirləri (ARG GIT_SHA, LABEL revision) son stage-in sonuna qoy.',
            'Base image-i sabitlə (node:20.11-slim və ya digest ilə), ki, gələn ay yenidən build eyni layer-lərdən başlasın.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Eyni RUN-da silmək kifayət deyil">
            <Code>RUN npm ci && rm .npmrc</Code> faylı yalnız o eyni sətirdə gəlibsə həmin layer-dən kənarda saxlayır.
            Onu <Code>COPY</Code> gətiribsə, o <Code>COPY</Code> ayrıca layer-dir və token-i saxlayır (quiz 1).
          </Trap>
          <Trap title="Yuxarıdakı sha hər şeyi yenidən qurur">
            Erkən sətirdə işlədilən <Code>ARG</Code> həmin sətrin mətnini hər commit-də dəyişir, ona görə altındakı hər
            layer cache-i qaçırır, <Code>npm ci</Code> də (quiz 2).
          </Trap>
          <Trap title="Həmişəlik cache-də">
            <Code>RUN apt-get update</Code> və ya <Code>RUN curl …/latest</Code> mətninə görə cache-lənir, ona görə
            yuxarıda nəsə dəyişənə qədər image keçən ayın paketlərini saxlayır. Versiyaları sabitlə və ya cədvəllə{' '}
            <Code>--no-cache</Code> ilə yenidən build et.
          </Trap>
          <Trap title="Console nə göstərir">
            Burada Docker işləmir. Builder Docker-in (BuildKit-in) layer cache-inin modelidir: hər layer-in id-si
            parent-in id-sini, sətrini və köçürdüyü faylları sha256 ilə hash edir. Real Docker cache açarını və
            məzmun digest-ini ayrı saxlayır, ölçülər isə uydurma yuvarlaq rəqəmlərdir. Göndərilən bundle-ın özündəki
            secret-lər{' '}
            <LessonLink course="ship" slug="secrets-in-the-build">
              Build-ə yazılmış secret-lər
            </LessonLink>{' '}
            dərsində, koddakı və log-lardakı secret-lər isə Security kursunun{' '}
            <LessonLink course="sec" slug="secrets">
              Secrets
            </LessonLink>{' '}
            dərsindədir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bu Dockerfile dəyişikliyini approve edərdinmi? O, registry token-ini yalnız npm ci üçün köçürür və eyni RUN sətrində silir. Hansı layer-lərdə .npmrc var və o image-dədirmi?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. COPY .npmrc . ayrıca layer-dir (3), növbəti sətirdəki rm isə onu yalnız gizlədir. Sonra COPY . . onu yenidən 5-ci layer-ə köçürür, çünki heç nə onu ignore etmir, ona görə o hətta son fayllardadır. Token-i RUN --mount=type=secret ilə mount et və .npmrc-ni .dockerignore-a yaz."
          />
          <Quiz
            filename="predict.js"
            question="Dockerfile commit sha-nı yuxarıda bir label-ə yazır. Yalnız sənədləri dəyişən iki commit bir-birinin ardınca build olunur. Nə işləyir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Hər iki build npm ci-ı və build-i işlədir. LABEL sətrinin mətnində sha var, ona görə onun layer id-si hər commit-də dəyişir və altındakı hər layer yeni parent alır. ARG və LABEL-i son stage-in sonuna köçür."
          />
          <Quiz
            filename="predict.js"
            question="İki stage-li build üç dəfə release olunur: ilk dəfə, app.js dəyişəndən sonra, sonra package.json dəyişəndən sonra. Build stage-də | son stage-də nə işləyir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Kod dəyişikliyi yalnız npm run build-i yenidən işlədir. Son stage-in npm ci --omit=dev-i cache-dədir, çünki manifest-i dəyişməyib; COPY dist sadəcə köçürür. Asılılıq dəyişikliyi quraşdırmanı hər iki stage-də yenidən işlədir."
          />
        </div>
      </Section>
    </Article>
  )
}
