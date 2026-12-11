import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Hydration". Technical terms (hydration, hydrate, HTML, DOM, server, client,
 * mismatch, listener, Suspense, boundary, render, commit, component, effect…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Server: App render olur',
    caption: 'Server-də renderToString App-i bir dəfə çağırır. useState 0 verir. Burada effect və event yoxdur: məqsəd string almaqdır.',
  },
  {
    title: 'Server: Where "server" deyir',
    caption: 'Server-də window yoxdur, ona görə env "server" olur. Dərsin bug-ı bu branch-dır: browser başqa nəticə hesablayacaq.',
  },
  {
    title: 'HTML string',
    caption:
      'Nəticə adi HTML-dir. React kiçik comment-lər əlavə edir: <!-- --> "clicked " ilə 0-ı ayırır, <!--$-->…<!--/$--> isə Suspense boundary-nin başlanğıc və sonunu işarələyir.',
  },
  {
    title: 'Browser: əvvəlcə HTML',
    caption:
      'Browser HTML-i hər hansı JavaScript işləməzdən əvvəl çəkir. Səhifə hazır görünür, amma burada hələ heç bir component yoxdur: bunlar sadəcə DOM node-larıdır.',
  },
  {
    title: 'Klik heç yerə getmir',
    caption:
      'İstifadəçi button-a klikləyir. onClick hələ işləməmiş JavaScript-dədir, ona görə heç kim dinləmir. Klik sadəcə itir, sonraya saxlanmır.',
  },
  {
    title: 'hydrateRoot',
    caption:
      'React öz event listener-lərini root-a bağlayır və render başladır. DOM node-ları yaratmaq əvəzinə, səhifədə artıq olanları mənimsəməyə çalışacaq.',
  },
  {
    title: 'App browser-də render olur',
    caption: 'App yenidən işləyir, indi browser-də, eyni başlanğıc state ilə: n = 0. Onun nəticəsi server-in göndərdiyini dəqiq təsvir etməlidir.',
  },
  {
    title: 'Button mənimsənilir',
    caption:
      'React mövcud DOM-u öz nəticəsi ilə yanaşı gəzir: <main>, sonra "clicked 0" ilə <button>. Tag və mətn uyğundur, ona görə node təkrar istifadə olunur və onClick bağlanır.',
  },
  {
    title: 'Where "client" render edir',
    caption: 'React Suspense boundary-yə daxil olur və Where-i çağırır. Browser-də window var, ona görə env "client" olur.',
  },
  {
    title: 'Mətn mismatch-i',
    caption:
      'Səhifədəki <p> "server" deyir, render isə "client". Hydration zamanı React mətni patch etmir. Bu boundary-dən imtina edir və onu sıfırdan render edəcək.',
  },
  {
    title: 'Yalnız boundary yenidən render olur',
    caption:
      'Where adi client render kimi yenidən render olur. Zərər ən yaxın Suspense-də dayanır: ondan yuxarıdakı button hydrate olmuş qalır. Boundary olmasaydı, bütün root yenidən qurulardı.',
  },
  {
    title: 'Commit və hesabat',
    caption:
      'Server-in <p>-si yeni <p>client ilə əvəzlənir. Sonra React onRecoverableError-u çağırır: səhifə bərpa olundu, amma sən səhv HTML göndərmisən.',
  },
  {
    title: 'Klik: indi işləyir',
    caption: 'Eyni fiziki button, yenə klik. Bu dəfə root listener hydrate olmuş node-da onClick-i tapır, setN(1) işləyir və App render olur.',
  },
  {
    title: 'Where yenidən render olur, commit',
    caption: 'Where App-in child-ı kimi render olur, yenə "client". DOM-da yalnız button-un mətni dəyişir: "clicked 1".',
  },
]

export const legend = ['indi render olur', 'render olub / yeni DOM', 'server DOM-u reuse olunub', 'mismatch', 'adi HTML']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Server rendering <Term>HTML</Term> göndərir ki, səhifə JavaScript yüklənməzdən əvvəl çəkilsin. O HTML ilk
          render-in sadəcə şəklidir: state yoxdur, handler yoxdur. <Term>Hydration</Term> bu şəkli yenidən qurmadan canlı
          React app-ə çevirən addımdır.
        </p>
        <KeyList>
          <KeyItem swatch="bg-[#334155]" name="Yalnız HTML">
            səhifə görünür, amma cansızdır. Buradakı klik heç kimin dinləmədiyi adi DOM node-una düşür.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Mənimsəmə">
            <Code>hydrateRoot</Code> component-lərini browser-də render edir və mövcud DOM-u nəticə ilə yanaşı gəzir.
            Uyğun gələn yerlərdə React server-in node-unu saxlayır və onun props və handler-lərini bağlayır.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Mismatch">
            mətn fərqlənən yerdə React səhifənin o hissəsinə etibar edə bilmir. Ən yaxın Suspense boundary-yə qədər (və ya
            bütün root-u) server HTML-ini atır, onu client-də render edir və recoverable error bildirir.
          </KeyItem>
        </KeyList>
        <p>
          Müqavilə sadədir: browser-dəki ilk render server-in yaratdığının eynisini verməlidir. İki mühit arasında fərqlənən
          hər şey bunu pozur.
        </p>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'hydrateRoot uyğun gələn hissələr üçün DOM yaratmır. Mövcud node-ları mənimsəyir və React-i onlara bağlayır.',
            'Hissə hydrate olunana qədər onun event handler-ləri yoxdur. hydrateRoot işləməzdən əvvəlki kliklər itir.',
            'Mətn mismatch-i React-i ən yaxın Suspense boundary-yə qədər server HTML-ini atmağa və o hissəni client-də render etməyə məcbur edir. Boundary yoxdursa, bütün root yenidən yaradılır.',
            'React bərpa olunmuş mismatch-ləri onRecoverableError ilə bildirir (React 19-da "Hydration failed because the server rendered text didn\'t match the client…").',
            'Atribut mismatch-ləri patch olunmur: React yalnız dev-də xəbərdarlıq yazır və DOM-da server dəyəri qalır.',
            'Yalnız browser-ə aid dəyərlər effect-ə aiddir: əvvəlcə server dəyərini render et, hydration-dan sonra yenilə.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title={<>typeof window, Date.now(), Math.random()</>}>
            Server ilə browser arasında fərqlənən istənilən dəyər mismatch yaradır. Sabit placeholder render et, sonra real
            dəyəri yalnız browser-də hydration-dan sonra işləyən <Code>useEffect</Code>-də təyin et.
          </Trap>
          <Trap title="suppressHydrationWarning gizlədir, düzəltmir">
            O, bir səviyyə dərinlikdə mətn mismatch-ini susdurur və React server mətnini saxlayır. Bir az fərqli ola bilən
            timestamp üçün yaxşıdır; client dəyərinin görünməsini gözləyirsənsə, yanlışdır.
          </Trap>
          <Trap title="Yanlış HTML nesting">
            <Code>{'<p>'}</Code> içində <Code>{'<div>'}</Code>-i browser-in HTML parser-i React görməzdən əvvəl yenidən
            yazır, ona görə DOM React-in gözlədiyinə uyğun gəlmir. Node əlavə edən browser extension-ları da eyni təsiri
            yaradır.
          </Trap>
          <Trap title="Sürətli çəkiliş sürətli interaktivlik deyil">
            Səhifə hazır olmamışdan çox əvvəl hazır görünə bilər. Böyük bundle-lar hydration-ı gecikdirir; ağacı Suspense
            ilə bölmək React-ə hissələri ayrı-ayrı hydrate etməyə və istifadəçinin toxunduğu hissəni önə çəkməyə imkan
            verir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="Hydration-dan əvvəlki kliklər: button nə göstərir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="İlk iki klik hydrateRoot hələ çağırılmamışdan əvvəl olur. Handler yoxdur, ona görə onlar itir. Hydration button-u n = 0 ilə mənimsəyir və yalnız sonuncu klik setN(1)-i işlədir."
          />
          <Quiz
            question="suppressHydrationWarning: səhifədə hansı mətn var?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Bu flag React-ə bu element-də fərqli mətni qəbul etməyi deyir. O, error bildirmir, DOM-u da patch etmir, ona görə növbəti render dəyişənə qədər server mətni qalır."
          />
          <Quiz
            question="Atribut mismatch-i: DOM-da nə var?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Atributlar mətn qədər ciddi yoxlanmır. React 19 yalnız dev-də console.error yazır (“…attributes of the server rendered HTML didn't match the client properties. This won't be patched up…”) və class=&quot;server&quot;-i yerində saxlayır. onRecoverableError-a heç nə getmir."
          />
        </div>
      </Section>
    </Article>
  )
}
