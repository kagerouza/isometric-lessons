import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "useFetch and keys". Technical terms (useFetch, key, payload, SSR, hydration, query, request,
 * refetch, setup…) and code stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Çağırışlarını sayan API',
    caption:
      'price route-u hər çağırışı sayğacla log edir. Hər server · api hit sətri ona bir real request-dir, ona görə console səhifənin nə qədər fetch etdiyini dəqiq göstərir.',
  },
  {
    title: 'useFetch SSR zamanı fetch edir',
    caption:
      'Server-də setup useFetch-i await edir və API çağırılır: hit 1, tea. Key verilməyəndə Nuxt onu URL-dən və option-lardan düzəldir, ona görə bu çağırış öz entry-sini alır.',
  },
  {
    title: 'Açıq key',
    caption:
      'jam çağırışı key: price qoyur. Entry indi request-ə görə yox, sənin verdiyin adla adlanır: price işlədən hər şey eyni data-dır.',
  },
  {
    title: 'Eyni key, fərqli request',
    caption:
      'egg çağırışı price key-ini təkrar işlədir. Mövcud entry-yə qoşulur, onun request-i isə hələ də jam-ındır: hit 3 yenə jam istəyir. egg heç vaxt request olunmur.',
  },
  {
    title: 'Hər iki ref bir entry-yə işarə edir',
    caption:
      'Server-in setup-ı tea-nın cents-ini və iki item-i log edir: jam və jam. jam və egg eyni data-dır, çünki eyni key-dirlər.',
  },
  {
    title: 'Brauzer payload-ı oxuyur',
    caption:
      'Səhifəni açmaq setup-ı brauzerdə yenidən işlədir. Hər useFetch öz key-ini payload-da tapır və data-nı oradan götürür: dördüncü api hit yoxdur, API yalnız SSR zamanı çağırıldı.',
  },
  {
    title: 'Səhifə səhv item göstərir',
    caption:
      'egg göstərməli olan paraqraf jam göstərir. Heç nə uğursuz olmadı, heç nə xəbərdarlıq etmədi: paylaşılan key iki çağırışa sakitcə bir nəticə verir.',
  },
  {
    title: 'Nəticələr HTML-in içində gedir',
    caption:
      'Səhifədəki payload script-i hər useFetch nəticəsini key-ə görə saxlayır. Brauzerin request-i ötürməsinə imkan verən budur, API-nin qaytardığı hər şeyin səhifə source-unda görünməsinin səbəbi də.',
  },
  {
    title: 'Bir key, bir data',
    caption:
      'Key-i Nuxt düzəltsin və ya özününkünü hər request üçün unikal et (id-ni və ya query-ni daxil et). Üç çağırış üç API hit-ə başa gəlir, hamısı server-də, brauzerdə heç biri.',
  },
]

export const legend = ['işdə olan çağırış və ya key', 'dayanmış data, payload-da', 'bir dəfə fetch olunub və təkrar işlənib', 'səhv data, paylaşılan key', 'iştirak etmir']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Code>useFetch</Code> <Code>$fetch</Code> üstəgəl <Term>key</Term>-dir. Server-də fetch edir və nəticəni key
          altında saxlayır; nəticə səhifənin payload-ına düşür; brauzerdə eyni çağırış öz key-ini payload-da tapır və
          yenidən fetch etmək əvəzinə onu işlədir. Key data-nın kimliyidir: bir key ilə iki çağırış, hər biri hansı URL
          və ya query ötürməsindən asılı olmayaraq, bir data-dır.
        </p>
        <KeyList>
          <KeyItem swatch="bg-micro" name="Bir dəfə fetch">
            SSR zamanı API çağırılır; hydration payload-ı oxuyur. Bu nümunədə: üç hit, hamısı server-də.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Avtomatik key">
            <Code>key</Code> olmadan Nuxt onu URL-dən və option-lardan çıxarır, ona görə fərqli request-lər fərqli
            entry-lər alır.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Paylaşılan key">
            key-i paylaşan çağırışlar entry-ni və onun request-ini paylaşır: sonrakı çağırışın option-ları nəzərə alınmır.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Reaktiv option-lar">
            <Code>query</Code>-dəki ref (və ya getter URL) dəyişəndə brauzerdə yenidən fetch edir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Data-nı başqa yerdə paylaşmaq və ya yeniləmək lazım deyilsə key-i yazma; lazımdırsa onu hər request üçün unikal et (`product-${id}`).',
            'Səhifənin render etdiyi data üçün useFetch (və ya useAsyncData) işlət ki, server-də bir dəfə fetch olunsun; event handler-lərdə $fetch işlət.',
            'Response-u pick və ya transform ilə, daha yaxşısı API-də kiçilt: bütün nəticə HTML-ə düşür.',
            'Dəyişəndə yenidən fetch etsin deyə refresh çağıran watch əvəzinə ref-ləri query-yə qoy.',
            'server: false-u yalnız HTML-də olmamalı və ya olması lazım olmayan data üçün işlət; səhifə əvvəlcə loading vəziyyətini göstərir.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Kopyalanmış key">
            useFetch çağırışını kopyalayıb URL-i dəyişib key-i dəyişməmək kopyaya xəbərdarlıqsız birinci çağırışın data-sını
            verir. Review-da təkrarlanan key-ləri axtar.
          </Trap>
          <Trap title="Setup-dakı $fetch iki dəfə fetch edir">
            Setup-ın yuxarısındakı adi <Code>$fetch</Code> server-də və brauzerdə yenidən işləyir, çünki onun nəticəsini
            heç nə payload-da saxlamır.{' '}
            <LessonLink course="vue" slug="ssr-and-hydration">
              Vue hydration dərsi
            </LessonLink>{' '}
            ardınca gələ biləcək mismatch-i göstərir.
          </Trap>
          <Trap title="Fetch await olunmayanda data boş başlayır">
            <Code>server: false</Code> və ya <Code>lazy: true</Code> ilə <Code>data</Code> əvvəlcə{' '}
            <Code>undefined</Code>-dır: loading vəziyyəti render et və <Code>status</Code> işlət, dəyərin orada olduğunu
            fərz etmə.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə real Nuxt 4.7 ilə build olunur (production build) və headless Edge-də açılır. API server-də işləyir,
            ona görə hər hit hansı tərəfin istəməsindən asılı olmayaraq <Code>server · api hit</Code> kimi çap olunur.{' '}
            <Code>browser · </Code> sətri səhifənin Edge-dəki setup-ıdır. Qalanını payload script-ini <Code>eval</Code>{' '}
            ilə oxuyan <Code>run.js</Code> çap edir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bu header-i approve edərdinmi? Yalnız sayı göstərir. Son məhsul HTML-dədirmi?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. Template bir rəqəm göstərir, amma useFetch bütün response-u payload-a qoyur: bir say göstərmək üçün 300 məhsulun hamısı HTML-də gedir. transform: (d) => d.length işlət və ya sayı qaytaran API yaz."
          />
          <Quiz
            filename="predict.js"
            question="page query-dəki ref-dir. Düyməyə klikləyəndə nə olur?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Səhifə 1 SSR zamanı fetch olunur. Klik page-i dəyişir, useFetch isə öz query-sini izləyir, ona görə brauzer səhifə 2-ni fetch edir və paraqraf yenilənir. watch və ya refresh lazım deyil."
          />
          <Quiz
            filename="predict.js"
            question="server: false ilə server HTML-ində nə var və brauzer nə göstərir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Server fetch-i ötürür, ona görə HTML-də loading yazılıb və payload-da data yoxdur. Hydration-dan sonra brauzer API-ni çağırır (server sətri) və paraqraf xəbəri göstərir."
          />
        </div>
      </Section>
    </Article>
  )
}
