import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "The client router cache". Technical terms (router cache, Link, prefetch, soft
 * navigation, segment, layout, page, RSC, request, state, refresh, reload…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'İki statik səhifə, bir dinamik',
    caption:
      'Build /shop/a və /shop/b-ni prerender edir (○). /shop/live connection()-ı await edir, ona görə ƒ-dir: hər request üçün server-də render olur. Üçü də shop layout-unu paylaşır.',
  },
  {
    title: 'İlk yüklənmə document-dir',
    caption:
      "/shop/a-nı açmaq adi HTML request-idir. Brauzer layout-u, Counter-i və page a-nı render edir, Counter mount olur. Bundan sonra işi router götürür.",
  },
  {
    title: 'Görünən link-lər prefetch edir',
    caption:
      'Hər Link viewport-a düşən kimi router onun route-unu prefetch edir: əvvəl route tree (/_tree), sonra segment-lər. Statik səhifələr üçün bu, onları göstərməyə lazım olan hər şeydir.',
  },
  {
    title: 'Dinamik link az prefetch edir',
    caption:
      'live link-i də prefetch olunur, amma yalnız route tree və head gəlir, no-store ilə. Səhifənin özü request-dən asılıdır, ona görə əvvəlcədən render olunmur.',
  },
  {
    title: 'Bir az client state',
    caption: 'Counter-ə üç dəfə klik et. Bu state brauzerdə, ortaq layout-un içində yaşayır.',
  },
  {
    title: "B-yə keçid: request yoxdur",
    caption:
      'B-yə klik heç bir şəbəkə request-i göndərmir: page b artıq router cache-dədir. Yalnız page segment-i dəyişir; layout və Counter mount olaraq qalır, hələ də 3.',
  },
  {
    title: 'live-a keçid: yalnız RSC',
    caption:
      'Cache-də live üçün render ediləcək heç nə yoxdur, ona görə router onu fetch edir: rsc: 1 və cari route tree ilə bir request, prefetch header-i yoxdur. Server render edir; cavab HTML yox, RSC-dir.',
  },
  {
    title: 'Layout sağ qaldı',
    caption:
      "Hələ də 3 və ikinci 'Counter mounted' yoxdur. Soft navigation yalnız ortaq layout-un altındakı segment-ləri əvəz edir. Yenə A-ya: cache-dən, request-siz.",
  },
  {
    title: 'Back: birbaşa cache-dən',
    caption:
      'Brauzerin back düyməsi live-ı eyni T1 timestamp-i ilə yenə göstərir. Request olmadı, server heç nə log etmədi: back və forward router-in saxladığını təkrar istifadə edir.',
  },
  {
    title: 'Yeni Link klik-i dinamiki yenidən fetch edir',
    caption:
      "A-ya keç, sonra yenə live-a klik et. Back-dən fərqli olaraq yeni naviqasiya default olaraq dinamik datanı təkrar istifadə etmir: daha bir RSC request, daha bir server render, timestamp T2.",
  },
  {
    title: 'router.refresh() yenidən fetch edir',
    caption:
      'Refresh düyməsi server-dən cari route-u yenidən istəyir (T3) və prefetch olunmuş entry-ləri atır, onlar yenidən fetch olunur. Counter 3-ü saxlayır: refresh yeni server output-unu canlı ağaca birləşdirir.',
  },
  {
    title: 'Reload hər şeyi sıfırlayır',
    caption:
      'Brauzer reload-u yeni document-dir: server-dən HTML, boş router cache, link-lərin təzə prefetch-i və 0-dan mount olan yeni Counter.',
  },
]

export const legend = ['render olunur / fokusda', 'statik / prefetch olunub', 'brauzerdə / təzə', 'dinamik / şəbəkə', 'yalnız tree']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          İlk HTML yüklənməsindən sonra brauzer <Term>router cache</Term> saxlayır: route segment-ləri üçün RSC payload-lar,
          URL üzrə. <Code>&lt;Link&gt;</Code> onu əvvəlcədən doldurur (prefetch), klik ondan oxuyur və yalnız çatışmayan
          hissə RSC request kimi server-ə gedir. Yeni segment-lər sonra artıq mount olunmuş ağaca birləşdirilir, ona görə iki
          səhifənin paylaşdığı layout-lar heç vaxt sökülmür.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Prefetch olunub, statik">
            ○ route üçün prefetch bütün segment-ləri gətirir (<Code>/_tree</Code>, sonra <Code>__PAGE__</Code>), ona görə klik
            heç bir request göndərmir.
          </KeyItem>
          <KeyItem swatch="bg-neutral" name="Yalnız tree, dinamik">
            ƒ route üçün default prefetch yalnız route tree və head gətirir. Klik yenə server-dən render istəməlidir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Brauzerdə">
            mount olunmuş ağac. Soft navigation page segment-ini dəyişir və layout state-ini saxlayır; reload və ya adi{' '}
            <Code>&lt;a&gt;</Code> hamısını atır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Link production build-də viewport-a düşəndə prefetch edir. Ekranın aşağısındakı link-lər scroll olunub görünənə qədər gözləyir.',
            'Soft navigation rsc: 1 ilə (və next-router-state-tree-də cari ağacla) fetch-dir. Cavab həmişə text/x-component-dir, HTML yox.',
            'Dəyişiklikdən yuxarıdakı segment-lər (ortaq layout-lar və onların client component-ləri) state-ləri ilə mount qalır; yalnız dəyişən segment əvəz olunur.',
            'Back və forward router cache-in saxladığını istifadə edir; bu dərsdə onlar dinamik səhifə üçün də request göndərmədi.',
            'Dinamik səhifəyə yeni Link naviqasiyası default olaraq onu yenidən fetch edir. Statik prefetch-lər təkrar istifadə olunur.',
            'router.refresh() cari route-u server-dən yenidən fetch edir, prefetch olunmuş entry-ləri təmizləyir və client state-i saxlayır.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Prefetch production-a aiddir">
            <Code>next dev</Code> altında link-lər viewport-da prefetch olunmur, ona görə naviqasiya yavaş görünür və Network
            tab-ı fərqlənir. Prefetch-i <Code>next build</Code> və <Code>next start</Code> ilə yoxla.
          </Trap>
          <Trap title="Back-də köhnə dinamik data">
            Back live səhifəsini köhnə timestamp-i ilə göstərdi. Səhifə hər göstəriləndə təzə olmalıdırsa,{' '}
            <Code>router.refresh()</Code> çağır və ya client-də fetch et. Dinamik səhifələrə Link naviqasiyaları üçün təkrar
            istifadə müddəti <Code>experimental.staleTimes.dynamic</Code>-dir: onu 30 edəndə live-a ikinci klik request
            göndərmədi.
          </Trap>
          <Trap title="State component harada yaşayırsa, oradadır">
            <Code>Counter</Code>-i layout-dan hər page-ə köçür, hər naviqasiyada sıfırlanacaq, çünki əvəz olunan hissə page
            segment-idir. Sağ qalmalı olan state-i ortaq layout-a qoy.
          </Trap>
        </Traps>
        <p className="mt-6 text-sm text-muted">
          Output: <Code>_rsc=…</Code> hər request-in hash-ini, <Code>&lt;T1&gt;</Code>…<Code>&lt;T4&gt;</Code> isə
          timestamp-ləri əvəz edir. <Code>/favicon.ico</Code> üçün 404 göstərilmir.
        </p>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="layout.tsx"
            question="Counter indi layout-da yox, hər page-dədir. Sonda nə göstərir və neçə dəfə mount oldu?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Naviqasiyanın əvəz etdiyi page segment-idir, ona görə hər page-in Counter-i yeni component-dir: çıxanda unmount olur, qayıdanda 0-dan təzə mount olur."
          />
          <Quiz
            filename="page.tsx"
            question="prefetch={true} ilə dinamik səhifə. Server nə vaxt log edir və klik nə göndərir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="prefetch={true} yalnız tree-ni yox, tam route-u istəyir, ona görə server dinamik səhifəni link görünən kimi render edir. Klik sonra router cache-dən verilir."
          />
          <Quiz
            filename="layout.tsx"
            question="Nav adi <a> tag-lərindən istifadə edir. /q/a-da counter-ə 3 dəfə klik et, sonra B. Nə olur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Adi anchor brauzer naviqasiyasıdır: yeni HTML document, yeni React root və boş router cache. Heç nə prefetch olunmur və heç bir state, ortaq layout-dakı da, sağ qalmır."
          />
        </div>
      </Section>
    </Article>
  )
}
