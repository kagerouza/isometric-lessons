import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Loading states". Technical terms (lazy, status, pending, query, ref, refresh, hydration,
 * navigation…) and code stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'İzlənən query ilə lazy fetch',
    caption:
      'Siyahı səhifəsi /api/items-i query { n } və lazy: true ilə fetch edir. API 600 ms çəkir, səhifənin gözləyərkən nə etdiyini görmək üçün kifayət qədər.',
  },
  {
    title: 'Server onsuz da gözləyir',
    caption:
      '/list-i request etmək onu server-də render edir və HTML artıq item 1 deyir: server-də lazy heç nəyi dəyişmir. Server render orada işləyən hər fetch-i gözləyir.',
  },
  {
    title: 'lazy naviqasiya edəndə önəmlidir',
    caption:
      '/list-ə linkə klik brauzerdə naviqasiya edir. Fetch lazy olduğu üçün səhifə dərhal status pending ilə render olunur və request gedir.',
  },
  {
    title: 'Loading vəziyyətini sən çəkirsən',
    caption:
      'Status pending olduqca data hələ boşdur, ona görə template loading… göstərir. lazy olmasa, URL dəyişərdi, amma köhnə səhifə data gələnə qədər qalardı.',
  },
  {
    title: 'Status success-ə keçir',
    caption:
      'Cavab gəlir, status success olur və watcher bunu log edir. Səhifə item 1 göstərir. Yavaş API-ı izləməyin yolu status-u watch etməkdir.',
  },
  {
    title: 'İzlənən query yenidən fetch edir',
    caption:
      'next-ə klik n-i 2 edir. Query n ref-inin özünü saxlayır, ona görə useFetch onu watch edir: status pending olur, API n = 2 alır və səhifə item 2 göstərir.',
  },
  {
    title: 'Dəyəri yox, ref-i ötür',
    caption:
      'query: { n } ref-i ötürür. query: { n: n.value } 1 rəqəmini ötürərdi və n-i sonra dəyişmək heç nə fetch etməzdi. Quiz-lər bunu göstərir.',
  },
  {
    title: 'refresh() yenidən soruşur',
    caption:
      'refresh() eyni request-i təkrarlayır: n hələ 2-dir, status pending olub success-ə qayıdır, hit 4. Server-in etdiyini bildiyin dəyişiklikdən sonra işlət.',
  },
  {
    title: 'Lazy boş data-nı idarə etmək vədidir',
    caption:
      'lazy ilə səhifəni data-sından əvvəl alırsan, ona görə data-nı oxuyan hər yer onun boş olmasının öhdəsindən gəlməlidir. Ani naviqasiyanın qiyməti budur.',
  },
]

export const legend = ['indi işdədir', 'sakit durur', 'data gəldi, render olundu', 'hələ yüklənir', 'fetch olunmayıb']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Code>useFetch</Code> sənə <Code>data</Code>, <Term>status</Term> (<Code>idle</Code>, <Code>pending</Code>,{' '}
          <Code>success</Code>, <Code>error</Code>) və <Code>refresh</Code> verir. Səhifənin nə vaxt gözlədiyini iki
          option həll edir. Server-də render orada işləyən fetch-ləri həmişə gözləyir, ona görə HTML-də data olur.{' '}
          <Code>lazy: true</Code> yalnız brauzerdəki naviqasiyanı dəyişir: yeni səhifə dərhal render olunur, data sonra
          gəlir. <Code>server: false</Code> server-i tamamilə buraxır və hydration-dan sonra fetch edir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="Default">
            server gözləyir; linkə klik də data gələnə qədər gözləyir (köhnə səhifə qalır).
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="lazy: true">
            server yenə gözləyir; linkə klik əvvəlcə səhifəni status <Code>pending</Code> və boş data ilə göstərir.
          </KeyItem>
          <KeyItem swatch="bg-neutral" name="server: false">
            server HTML-ində data yoxdur (status <Code>idle</Code>); brauzer hydration-dan sonra fetch edir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="İzlənən input-lar">
            <Code>query</Code>-dəki ref-lər watch olunur: birini dəyiş, yenidən fetch edir. <Code>refresh()</Code> eyni
            input-larla yenidən soruşur.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'lazy-ni ani naviqasiyanın tam ilk kadrdan daha vacib olduğu yerdə işlət və data-nı oxuduğun hər yerdə boş data-nı idarə et.',
            'server: false-u yalnız server-in fetch edə bilmədiyi və ya etməməli olduğu data üçün işlət (istifadəçiyə aid, yalnız brauzer, HTML-də lazım olmayan).',
            'Dəyişiklik yenidən fetch etməlidirsə, query-də .value yox, ref ötür.',
            'server: false ilə ilk render-i yalnız data-ya əsaslandır; status və pending hydration zamanı artıq fərqlənir.',
            'Server-də nəyisə dəyişəndən sonra səhifəni yenidən yükləmək əvəzinə refresh() çağır.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="lazy ilk yüklənməni sürətləndirmir">
            Tam səhifə yüklənməsi server-də render olunur, server isə <Code>lazy</Code> nə desə də data-nı gözləyir.
            Yalnız tətbiq daxilində kliklənən linklər data-sı gəlməzdən əvvəl render olunur.
          </Trap>
          <Trap title="Yalnız naviqasiyada baş verən crash">
            <Code>data.value.length</Code> oxuyan lazy səhifə tam yüklənmədə işləyir (server onu doldurub), linkə klikdən
            sonra isə throw edir (boş data). Lazy səhifələri onlara naviqasiya edərək test et.
          </Trap>
          <Trap title="server: false və template-də status">
            Server <Code>idle</Code> render edir, amma brauzer hydrate edənə qədər fetch başlayıb və status{' '}
            <Code>pending</Code>-dir, ona görə Vue mismatch bildirir. O an hər iki tərəfdə boş olan <Code>data</Code>-dan
            render et.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə real Nuxt 4.7 ilə build olunur (production build), Node server-i ilə verilir və headless Edge-də açılır.
            API 600 ms gözləyir və hit sayını data-nın içində qaytarır, ona görə sətirlərin sırası yalnız brauzerdən gəlir.
            Driver, <Code>run.js</Code>, klikləyir və səhifəni oxumazdan əvvəl 800 ms gözləyir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bu dəyişikliyi approve edərdinmi? /orders-in tam yüklənməsində və linkə klikdən sonra nə olur?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. Tam yüklənmə işləyir: server gözlədi, ona görə data-da iki order var. Linkə klikdən sonra lazy səhifə data-dan əvvəl render olunur, data hələ boşdur və data.length throw edir. Onu qoru (data?.length) və ya loading vəziyyəti göstər."
          />
          <Quiz
            filename="predict.js"
            question="Düymə q-nu jam edir. Neçə search request-i edilir və nə üçün?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Bir, server-də, tea üçün. Query ref-i yox, q.value-nu, 'tea' string-ini aldı, ona görə q-nu heç nə watch etmir və klik heç nə fetch etmir. Yenidən fetch etmək üçün query: { q } (ref-i) ötür."
          />
          <Quiz
            filename="predict.js"
            question="Tövsiyələr server: false ilə yüklənir. Server nə göndərir, brauzerdə nə olur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Server status idle render edir. Brauzerdə fetch hydration-dan əvvəl başlayıb, ona görə status pending-dir və Vue mismatch bildirir, sonra tövsiyə render olunur. İlk render-i status-a yox, data-ya əsaslandır."
          />
        </div>
      </Section>
    </Article>
  )
}
