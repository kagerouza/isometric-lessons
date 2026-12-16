import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Head and SEO". Technical terms (head, title, meta, tag, crawler, preview, setup, render, server,
 * browser…) and code stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Hər title üçün bir template',
    caption:
      'app.vue titleTemplate-i bir dəfə təyin edir. Title təyin edən səhifə “title · Shop” alır; heç nə təyin etməyən səhifə isə sadəcə Shop.',
  },
  {
    title: 'Səhifənin setup-ında useSeoMeta',
    caption:
      'Çay səhifəsi useSeoMeta-nı setup-ı işləyərkən çağırır. Server-də bu render zamanıdır, ona görə tag-lar göndərilməzdən əvvəl HTML-ə düşür.',
  },
  {
    title: 'og:image link preview-ları üçündür',
    caption:
      'Chat tətbiqləri və sosial saytlar URL-i fetch edib preview kartını çəkmək üçün og: tag-larını oxuyur. ogImage <meta property="og:image"> olur.',
  },
  {
    title: 'Server HTML-ində title var',
    caption:
      '/tea-nin HTML-ini heç bir JavaScript işlətmədən oxumaq Green tea · Shop tapır: template-dən keçmiş səhifə title-ı. Crawler-in index etdiyi budur.',
  },
  {
    title: 'Preview şəkli də',
    caption: 'og:image tag-ı eyni HTML-dədir, ona görə /tea-yə link öz şəkli ilə kart alır.',
  },
  {
    title: 'onMounted-də təyin olunan title',
    caption:
      'Mürəbbə səhifəsi title-ı onMounted-in içində təyin edir. Mount yalnız brauzerdə, hydration-dan sonra olur. Server onu heç vaxt işlətmir.',
  },
  {
    title: 'Crawler default-u görür',
    caption:
      '/jam-in server HTML-ində sadəcə Shop var, og:image yoxdur. Crawler və ya preview bot-u bunu oxuyub dayanır: səhifə şəkilsiz, Shop kimi siyahıya düşür.',
  },
  {
    title: 'Brauzer düzəldir, amma gec',
    caption:
      'Real brauzerdə səhifə mount olur və tab Plum jam · Shop deyir. İnsan düzgün title-ı görür; HTML-i JavaScript işlətmədən oxuyan heç nə isə görmür.',
  },
  {
    title: 'Head tag-larını sonra yox, setup-da təyin et',
    caption:
      'Düzəliş useHead-i onMounted-dən setup-ın yuxarısına köçürməkdir. Title data-dan asılıdırsa, onu useFetch ilə fetch et ki, server-də də olsun.',
  },
]

export const legend = ['indi işdədir', 'sakit duran çağırış və ya tag', 'server HTML-ində', 'brauzer işləyənə qədər yoxdur', 'yoxdur']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Axtarış sistemləri, chat tətbiqləri və sosial saytlar səhifəni siyahıya salmaq və preview çəkmək üçün onun{' '}
          <Code>{'<head>'}</Code>-ini oxuyur. Onların çoxu sənin JavaScript-ini heç vaxt işlətmir, ona görə vacib olan
          server-in göndərdiyi HTML-dir. <Code>useHead</Code> və <Code>useSeoMeta</Code> server render zamanı, yəni
          komponentin <Term>setup</Term>-ı işləyərkən çağırılanda həmin HTML-ə tag əlavə edir. Head tag-larını sonra (
          <Code>onMounted</Code>-də, yalnız brauzerdəki fetch-dən sonra) təyin edən hər şey insanlar üçün tab title-ını
          dəyişir, crawler-lər üçün isə heç nəyi.
        </p>
        <KeyList>
          <KeyItem swatch="bg-micro" name="Setup-da təyin et">
            setup-ın yuxarı səviyyəsindəki çağırışlar server-də işləyir və HTML-ə düşür; naviqasiyadan sonra brauzer onları
            sinxron saxlayır.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="titleTemplate">
            <Code>app.vue</Code>-dakı bir template hər səhifənin title-ını “title · Shop”-a çevirir və title-ı olmayan
            səhifələrə default verir.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Ən dərindəki qalib gəlir">
            bir neçə komponent eyni tag-ı təyin edəndə sonuncu render olunan (səhifə, onun içindəki child) qalib gəlir,
            HTML-də isə yenə bir <Code>{'<title>'}</Code> və bir description olur.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Sonrakı görünmür">
            <Code>onMounted</Code> və <Code>{'server: false'}</Code> fetch-ləri yalnız brauzerdə işləyir: onların tag-ları
            server HTML-inə heç vaxt çatmır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'useHead və ya useSeoMeta-nı onMounted-də və ya event handler-də yox, səhifənin setup-ının yuxarısında çağır.',
            'Title data-dan gəlirsə, onu useFetch ilə (server-də) fetch et və getter ötür: title: () => data.value?.name.',
            'Bütün sayt üçün titleTemplate-i və default-ları app.vue-ya qoy, səhifələr onları üstələsin.',
            'Paylaşılan hər səhifəyə og:title, og:description və og:image ver (production-da mütləq URL).',
            'Crawler-in nə gördüyünü dev tools-da yox, səhifəni JavaScript-siz request edərək yoxla (curl və ya view-source).',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Tab-da düzgün görünür">
            <Code>onMounted</Code>-də təyin olunan title yüklənmədən bir az sonra brauzer tab-ında görünür, ona görə tez əl
            yoxlamasından keçir. Yalnız xam HTML onun crawler-lər üçün yox olduğunu göstərir.
          </Trap>
          <Trap title="Komponentlər səhifənin üstünə yazır">
            Səhifənin dərinliyində <Code>useSeoMeta</Code> çağıran widget səhifənin description-ını üstələyir, çünki daha
            gec render olunur. Head tag-larını səhifələrdə və layout-larda saxla.
          </Trap>
          <Trap title="Nisbi og:image">
            Preview bot-ları şəkli öz server-lərindən fetch edir, ona görə production-da <Code>/img/tea.png</Code>-in önünə
            domenin lazımdır. Sayt URL-ini bir dəfə təyin et və mütləq URL-ləri ondan qur.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə real Nuxt 4.7 ilə build olunur (production build) və Node server-i ilə verilir. <Code>run.js</Code> hər
            səhifənin xam HTML-ini (crawler-in aldığını) oxuyur və tapdığı title və og:image-i, ya da <Code>none</Code> çap
            edir; sonra /jam-ı headless Edge-də açıb <Code>document.title</Code>-ı oxuyur. Server tərəfli data-nı{' '}
            <LessonLink course="nuxt" slug="usefetch-and-keys">
              useFetch dərsi
            </LessonLink>{' '}
            göstərir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bu SEO dəyişikliyini approve edərdinmi? Server HTML-ində hansı title var?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. server: false məhsulun yalnız brauzerdə fetch olunması deməkdir, ona görə server-də data null-dur və title Shop-a düşür. Crawler-lər Shop-u index edir. server: false-u sil ki, title server render-ində olsun."
          />
          <Quiz
            filename="predict.js"
            question="app.vue da, səhifə də title təyin edir. HTML-də neçə <title> tag-ı var və hansı?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Head manager hər növdən bir tag saxlayır və sonrakı, daha dərin çağırış qalib gəlir: səhifə app.vue-nun içində render olunur, ona görə Home Shop-u əvəz edir. Yenə də yalnız bir <title> var."
          />
          <Quiz
            filename="predict.js"
            question="Səhifənin içindəki komponent də description təyin edir. HTML-ə hansı düşür?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Bir description və o komponentindir: Rating səhifənin setup-ından sonra render olunur, ona görə onun useSeoMeta-sı səhifəninkini üstələyir. Head tag-ları səhifələrə və layout-lara aiddir."
          />
        </div>
      </Section>
    </Article>
  )
}
