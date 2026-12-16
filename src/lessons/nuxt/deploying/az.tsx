import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Deploying". Technical terms (build, preset, runtime config, prerender, env, server, deploy,
 * node_modules, route rule…) and code stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Config build zamanı oxunur',
    caption:
      'nuxt.config.ts bir dəfə, nuxt build işləyəndə işləyir. process.env.LABEL o zaman, build maşınında oxunur və nə idisə build-ə yazılır.',
  },
  {
    title: 'Route rule: prerender',
    caption:
      'prerender: true build-in /about-u özü render etməsini və HTML-i fayl kimi saxlamasını təmin edir. Checker bu baş verəndə build · prerender /about çap edir.',
  },
  {
    title: 'Build bir qovluqdur',
    caption:
      '.output üç şey saxlayır: nitro.json (necə build olunub), public (olduğu kimi verilən fayllar) və server (app). Deploy bu qovluğu kopyalamaq deməkdir.',
  },
  {
    title: 'Öz node_modules-u',
    caption:
      'server/index.mjs giriş nöqtəsidir, server/node_modules isə onun import etdiyi paketləri, Vue da daxil, build tərəfindən izlənib kopyalanmış halda saxlayır. Proyektin node_modules-u server-də lazım deyil.',
  },
  {
    title: 'Prerender olunmuş səhifə fayldır',
    caption:
      'public/about/index.html adi HTML-dir. Fayl verən istənilən şey (Node server-i, CDN, nginx) onu Vue işlətmədən göndərə bilər.',
  },
  {
    title: 'Formanı preset seçdi',
    caption:
      'node-server default preset-dir: node .output/server/index.mjs ilə başlatdığın Node HTTP server-i. Digər preset-lər (vercel, netlify, cloudflare-pages, static) .output-u öz platformalarının formasında yazır.',
  },
  {
    title: 'Server öz env-i ilə başlayır',
    caption:
      'Deploy server-i LABEL=from-start və NUXT_PUBLIC_SHOP=Tea House ilə başladır. PORT və HOST da eyni yolla, başlanğıcda oxunur.',
  },
  {
    title: 'Başlanğıcda NUXT_ dəyişənləri qalib gəlir',
    caption:
      '/-nin render-i runtime config-i oxuyur. NUXT_PUBLIC_SHOP public.shop-a uyğun gəlir, ona görə dev shop-u əvəz edir: Tea House. Bir build staging-də və production-da belə işləyir.',
  },
  {
    title: 'LABEL build-də donduruldu',
    caption:
      'label unset çap edir. O build işləyəndə, LABEL təyin olunmayan yerdə hesablandı; başlanğıcda LABEL təyin etmək heç nəyi dəyişmir, çünki o zaman onu heç kim oxumur.',
  },
  {
    title: 'Fayl verilir, heç nə render olunmur',
    caption:
      '/about render /about sətri olmadan About us qaytarır: server build-in yazdığı faylı göndərdi. Prerender olunmuş səhifə növbəti build-ə qədər hamı üçün eynidir.',
  },
]

export const legend = [
  'indi işdədir',
  'sakit duran fayl və ya setting',
  'build olunub, başlanğıcda oxunub, lazım olduğu kimi verilib',
  'build zamanı donub',
  'nəzərə alınmır və ya lazım deyil',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Code>nuxt build</Code> proyektini özünə yetən bir qovluğa, <Code>.output</Code>-a çevirir: yalnız import etdiyi
          paketlərlə server kodu, public fayllar və prerender etdiyi səhifələr. Onun formasını <Term>preset</Term> seçir
          (default olaraq Node server-i). İki an vacibdir və onlar fərqli maşınlarda baş verir: <em>build zamanı</em>,{' '}
          <Code>nuxt.config.ts</Code> işləyəndə və onun oxuduğu hər şey output-a dondurulanda, və <em>başlanğıc zamanı</em>,
          server öz environment-ini oxuyanda.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name=".output">
            <Code>server/index.mjs</Code> üstəgəl <Code>server/node_modules</Code>, <Code>public/</Code>,{' '}
            <Code>nitro.json</Code>. Onu kopyala və <Code>node .output/server/index.mjs</Code> işlət; install addımı yoxdur.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="NUXT_ dəyişənləri">
            başlanğıcda oxunur: <Code>NUXT_API_BASE</Code> <Code>runtimeConfig.apiBase</Code>-i,{' '}
            <Code>NUXT_PUBLIC_SHOP</Code> <Code>runtimeConfig.public.shop</Code>-u üstələyir. <Code>PORT</Code> və{' '}
            <Code>HOST</Code> da.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Config-də process.env">
            build zamanı oxunur: build maşınında nə vardısa, başlanğıcda nə təyin etsən də, production onu alır.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Prerender">
            <Code>{"'/about': { prerender: true }"}</Code> (bütün sayt üçün <Code>{"'/**'"}</Code> və ya{' '}
            <Code>nuxt generate</Code>) səhifələri build zamanı adi HTML fayllarına render edir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Bir dəfə build et, başlanğıcda konfiqurasiya et: staging və production üçün bir .output, fərqli NUXT_ dəyişənləri.',
            'Hər runtimeConfig key-inə nuxt.config.ts-də default ver və real dəyəri başlanğıcda onun NUXT_ adı ilə təyin et.',
            'Deploy-a xas dəyərlər üçün nuxt.config.ts-də process.env oxuma; o build zamanı donur.',
            'Yalnız .output-u göndər (Docker image yalnız o qovluğu kopyalaya bilər); proyektin node_modules-u geridə qalır.',
            'Yalnız növbəti build-ə qədər hər ziyarətçi üçün eyni olan səhifələri prerender et.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Ad key-ə uyğun olmalıdır">
            <Code>NUXT_</Code> + SCREAMING_SNAKE_CASE-də key path-ı: <Code>apiBase</Code> <Code>NUXT_API_BASE</Code>-dir,{' '}
            <Code>public.shop</Code> <Code>NUXT_PUBLIC_SHOP</Code>-dur. Prefiksi olmayan və ya <Code>runtimeConfig</Code>-də
            olmayan key üçün dəyişən səssizcə nəzərə alınmır.
          </Trap>
          <Trap title="Prerender donmuş deməkdir">
            Prerender olunmuş səhifə bir dəfə, build zamanı, cookie və request olmadan render olunur. Onun üstündəki şəxsi
            hər şey yenidən build edənə qədər hamı üçün guest versiyası kimi render olunur.
          </Trap>
          <Trap title="Build-də secret-lər">
            <Code>nuxt.config.ts</Code>-də oxunan secret build-in içinə düşür (<Code>public</Code> altında isə hər
            səhifəyə). Secret-ləri başlanğıcda təyin olunan private runtime config-də saxla; Shipping kursunun{' '}
            <LessonLink course="ship" slug="secrets-in-the-build">
              secrets in the build
            </LessonLink>{' '}
            dərsinə bax.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə real Nuxt 4.7 və default node-server preset-i ilə build olunur, sonra{' '}
            <Code>node .output/server/index.mjs</Code> ilə başladılır. <Code>// @env:</Code> sətirləri yalnız başladılan
            server-in environment-ini təyin edir; build onları görmür. <Code>run.js</Code> .output-un içinə baxır və
            build-lər arasında dəyişən ölçüləri və hash-ləri yox, adları və true/false çap edir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bu düzəlişi approve edərdinmi? Server API_URL təyin olunmuş halda başlayır. Səhifə nə göstərir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. process.env.API_URL nuxt build işləyəndə, təyin olunmadığı yerdə oxunur, ona görə localhost build-ə dondurulur. Config-də default saxla və server başlayanda NUXT_PUBLIC_API_URL təyin et."
          />
          <Quiz
            filename="predict.js"
            question="Ana səhifə prerender olunub və cookie oxuyur. Ana onu öz cookie-si ilə request edir. Nə çap olunur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Build /-i bir dəfə, request-siz və cookie-siz render edib guest səhifəsini saxladı. Runtime-da server o faylı göndərir: render sətri yoxdur və Ana Hi guest görür."
          />
          <Quiz
            filename="predict.js"
            question="Başlanğıcda iki dəyişən təyin olunub. /api/config nə qaytarır?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="NUXT_API_BASE apiBase key-inə uyğun gəlir və onu əvəz edir. TOKEN-in NUXT_ prefiksi yoxdur, ona görə Nuxt onu heç vaxt token key-inə bağlamır: default dəyəri, none, qalır. Düzgün ad NUXT_TOKEN-dir."
          />
        </div>
      </Section>
    </Article>
  )
}
