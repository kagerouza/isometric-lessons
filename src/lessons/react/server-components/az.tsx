import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Server Components". Technical terms (Server Components, client component,
 * "use client", payload, serializable, props, server, client, render, bundle, reference…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Request gəlir',
    caption:
      'Browser /product/7 istəyir. Server-də React ProductPage-i id = 7 ilə çağırır. Bu kod heç vaxt server-dən çıxmır, ona görə database client-i import edə bilər.',
  },
  {
    title: 'Database-i await et',
    caption:
      'Server Component async ola bilər. React bu component-lə davam etməzdən əvvəl db.product(7)-nin bitməsini gözləyir. Component-də nə useEffect, nə də loading state var.',
  },
  {
    title: 'Data gəldi',
    caption: 'p { name: "Desk lamp", cents: 4999 } olur. ProductPage davam edir və öz JSX-ini qaytarır.',
  },
  {
    title: 'HTML element-ləri nəticəyə çevrilir',
    caption:
      '<article> və <h1> adi element-lərdir. React onları payload-a data kimi yazır: tag, props və children, ad artıq içində.',
  },
  {
    title: 'Price server-də işləyir',
    caption:
      'Price-da "use client" yoxdur, deməli o da Server Component-dir. React onu elə burada çağırır və payload-a yalnız nəticəsi, <p>$49.99</p>, düşür. Kodu heç vaxt göndərilmir.',
  },
  {
    title: 'AddToCart çağırılmır',
    caption:
      'AddToCart "use client" modulundan gəlir. Server-də o import React-in çağıra biləcəyi funksiya yox, sadəcə fayla reference-dir. Onun useState və onClick-i burada heç nə demək deyil.',
  },
  {
    title: 'Reference və props',
    caption:
      'Payload ./AddToCart.jsx-ə pointer və onu çağırmaq üçün props alır. Props şəbəkədən keçir, ona görə serializable olmalıdır: id = 7 olar, funksiya olmaz.',
  },
  {
    title: 'Payload göndərilir',
    caption:
      'Ağac hazırdır və payload browser-ə stream olunur. Onda render olunmuş nəticə və "client component bura gəlir" işarəli boşluqlar var, server kodu heç vaxt yox.',
  },
  {
    title: 'Browser: ağacı yenidən qur',
    caption:
      'Browser-dəki React payload-ı oxuyur və <article>, <h1>, <p>-ni birbaşa ondan yaradır. ProductPage və Price burada mövcud deyil: işlədiləcək heç nə yoxdur.',
  },
  {
    title: 'Client kodunu yüklə',
    caption:
      '@1-də payload client modulunu göstərir. Browser AddToCart.jsx-i yükləyir. Bu fayl və onun import etdikləri bundle-dakı yeganə component kodudur.',
  },
  {
    title: 'AddToCart browser-də render olur',
    caption: 'İndi React AddToCart-ı payload-dakı props ilə, { id: 7 }, çağırır. useState false verir və button "Add to cart" yazır.',
  },
  {
    title: 'Klik: adi client state',
    caption:
      'Klik setAdded(true) çağırır. Yalnız AddToCart browser-də yenidən render olur. Server-ə yenidən müraciət edilmir; səhifənin qalanı toxunulmamış nəticədir.',
  },
  {
    title: 'Nə hara getdi',
    caption:
      'db client-i, ProductPage və Price server-də qaldı. Browser onların nəticəsini və bir kiçik client component aldı. Server Components-in bütün mənası bu bölgüdədir.',
  },
]

export const legend = ['indi işləyir', 'render olunmuş nəticə', 'client reference', 'gözləyir / yüklənir']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Server Components ilə bir React ağacı iki maşın arasında bölünür. Yuxarıdakı səhnə RSC protokolunun{' '}
          <Term>sadələşdirilmiş modelidir</Term>: real payload kompakt stream formatıdır, Next.js kimi framework-lər isə ilk
          yükləmə üçün onu HTML-ə də çevirir və hydrate edir. Bölgünün özü isə tam göstərildiyi kimi işləyir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="Server Components">
            default-dur. Yalnız server-də, hər request-də bir dəfə (və ya build zamanı) işləyir, <Code>async</Code> ola
            bilər və fayl və ya database-i birbaşa oxuyur. Kodları browser-ə heç vaxt göndərilmir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name={'"use client"'}>
            modulu server dünyasının sərhədi kimi işarələyir. Server-də onun export-ları funksiya yox, reference-dir. Onun
            import etdiyi hər şey də client koduna çevrilir.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Payload">
            server-in göndərdiyi: render olunmuş nəticə (element-lər, mətn), client modullarına reference-lər və onları render
            etmək üçün props. Bu props serialization-dan sağ çıxmalıdır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Component-lər Server Component-dir, əgər onların modulu və ya onları import edən modul "use client" ilə başlamırsa.',
            'Server Components state, effect və ya event handler istifadə edə bilmir. Bir dəfə render olur və nəticəsi həmin request üçün qətidir.',
            'Server-dən client component-ə ötürülən props serializable olmalıdır: primitive-lər, adi obyekt və array-lər, Date, Map, Set, promise-lər, JSX. Adi funksiyalar və class instance-ları yox.',
            'Client modulu Server Component import edə bilməz. Onun import etdiyi hər şey browser-də işləyir.',
            'Server Component yenə də client component-in içində dura bilər: onu children və ya başqa JSX prop kimi ötür. O, server-də render olur və hazır nəticə kimi gəlir.',
            'Client state dəyişiklikləri yalnız client component-ləri yenidən render edir. Təzə server nəticəsi üçün yeni request lazımdır, məsələn naviqasiya və ya refresh.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="&quot;use client&quot;-i çox yuxarı qoymaq">
            Root layout-u "use client" ilə işarələsən, altındakı hər component dependency-ləri ilə birlikdə client koduna
            çevrilir. Direktivi kiçik interaktiv yarpaqlara qoy, buradakı AddToCart kimi.
          </Trap>
          <Trap title="Callback-i aşağı ötürmək">
            Server Component-dən client component-ə <Code>{'onSelect={(x) => …}'}</Code> ötürmək alınmır: closure serialize
            oluna bilməz. Ya event-i client component-in içində idarə et, ya da reference kimi keçən, <Code>"use server"</Code>{' '}
            ilə işarələnmiş Server Function ötür.
          </Trap>
          <Trap title="Klikdə server-in yenidən işləyəcəyini gözləmək">
            Payload gəldikdən sonra server hissəsi sadəcə nəticədir. Client state-ini dəyişən klik Price və ya ProductPage-i
            yenidən yükləmir; təzə server data-sı üçün yeni request lazımdır.
          </Trap>
          <Trap title="Props vasitəsilə gizli məlumatı sızdırmaq">
            Payload-dakı hər şey browser-də görünür. Bütöv user record-unu client component-ə ötürmək render etmədiyin
            sahələr də daxil olmaqla hamısını göndərir. Yalnız client-ə lazım olanı ötür.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            question="Hansı prop sərhədi keçə bilmir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Adi obyektlərdən ibarət array-lər, string-lər və Date obyektləri RSC serializer-i tərəfindən dəstəklənir. Server-də yaradılmış funksiya kod və closure-dur və onu browser-ə göndərməyin yolu yoxdur. Yalnız Server Function-lar ('use server') reference kimi ötürülə bilər."
          />
          <Quiz
            question="Client modulu Server Component import edir"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="'use client' direktivi Tabs.jsx-i və onun import etdiyi hər şeyi client bundle-ının hissəsi edir. Stats indi client component-dir: async client component-lər dəstəklənmir və database browser-dən əlçatan deyil."
          />
          <Quiz
            question="Server Component-i children kimi ötürmək"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Page Server Component-dir, ona görə <Stats />-u server-də render edir və nəticəni payload-a Tabs-ın children-i kimi qoyur. Tabs sadəcə o hazır nəticəni yerləşdirir. Onun tab state-ini dəyişmək Tabs-ı browser-də yenidən render edir; Stats yenidən çağırılmır."
          />
        </div>
      </Section>
    </Article>
  )
}
