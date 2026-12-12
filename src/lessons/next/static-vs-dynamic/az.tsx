import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Static vs dynamic rendering". Technical terms (build, route, request, render,
 * prerender, static, dynamic, cookies, headers, searchParams, connection, header, cache…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'next build hər route-a baş çəkir',
    caption:
      'Build vaxtı ziyarətçi yoxdur. Next yenə də hər route-u render etməyə çalışır ki, HTML-i saxlasın və sonra işi təkrarlamasın. Dörd səhifə, dörd cəhd.',
  },
  {
    title: '/ build zamanı render olunur',
    caption:
      'Home request-dən heç nə oxumur, ona görə ziyarətçisiz də render olunur. console.log-u build output-unda çap olunur və tutduğu vaxt build vaxtıdır.',
  },
  {
    title: 'HTML rəfə qoyulur',
    caption: 'Hazır HTML (və RSC payload-ı) diskə yazılır. Bundan sonra / funksiya yox, fayldır: ○ Static.',
  },
  {
    title: 'cookies()-ə request lazımdır',
    caption:
      'Cart cookies()-i await edir. Build vaxtı cookie yoxdur, ona görə Next bu render-i dayandırır və route-u ƒ Dynamic kimi işarələyir. Onun console.log-u build zamanı heç işləmir.',
  },
  {
    title: 'searchParams da elədir',
    caption: 'Query string yalnız real request-də var. searchParams-ı await etmək /search-ü də eyni cür dynamic edir.',
  },
  {
    title: 'connection(): "ziyarətçini gözlə"',
    caption:
      'connection() heç nə oxumur. Sadəcə "məni hər request-də render et" deyir. Səhifə Next-in görə bilmədiyi səbəbdən dynamic olanda işlət: təzə vaxt, təsadüfi ədəd.',
  },
  {
    title: 'Route cədvəli',
    caption:
      'Build cədvəllə bitir: prerender olunan üçün ○, tələb olunanda render üçün ƒ. Yalnız ilk render log-u göründü; üç dynamic səhifə heç nə çap etmədi.',
  },
  {
    title: 'GET /: fayldan verilir',
    caption:
      'next start /-ə saxlanmış HTML ilə cavab verir. x-nextjs-cache: HIT onun prerender-dən gəldiyini deyir, Home isə işləmədi: server log-u yoxdur.',
  },
  {
    title: 'Yenə GET /: eyni vaxt',
    caption: 'Hər ziyarətçi build vaxtı dondurulmuş eyni byte-ları alır. Nə qədər reload etsən də, vaxt build log-undakıdır.',
  },
  {
    title: 'GET /cart indi render olunur',
    caption:
      'Dynamic route hər request-də işləyir. Log server terminalında çıxır, cookie dəyəri realdır, Cache-Control isə brauzerə və CDN-ə onu saxlamamağı deyir.',
  },
  {
    title: 'GET /search?q=lamp',
    caption: 'Eyni hekayə: səhifə bu request-in query string-i ilə işləyir. Dynamic cavablarda x-nextjs-cache header-i yoxdur.',
  },
  {
    title: 'GET /now, iki dəfə',
    caption: 'İki request, iki render, iki log sətri və iki fərqli vaxt. Heç dəyişməyən / ilə müqayisə et.',
  },
  {
    title: 'Nə həll etdi',
    caption:
      'async deyil, fayl adı deyil: çağırış. Route render-ində nəsə request istəyənə qədər static qalır. Sonra həmişəlik hər request-də render olunur.',
  },
]

export const legend = ['indi render olunur', '○ prerender olunub', 'ƒ hər request / şəbəkə', 'brauzerə göndərildi', 'hələ build olunmayıb']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Code>next build</Code> ziyarətçi olmadan bacardığı hər route-u render edir və nəticəni saxlayır. Request-ə
          toxunmadan render olunan route fayla çevrilir: <Term>○ Static</Term>. Render-i yalnız request-də olan nəsə
          istəyən route (cookie-lər, header-lər, query string və ya sadəcə "connection") build vaxtı bitirilə bilmir,
          ona görə Next onu funksiya kimi saxlayır: <Term>ƒ Dynamic</Term>. Build-in sonundakı route cədvəli hökmdür.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="○ Static">
            build zamanı bir dəfə render olunur. <Code>console.log</Code> sətirləri build output-unda görünür; hər
            request <Code>x-nextjs-cache: HIT</Code> və <Code>Cache-Control: s-maxage=31536000</Code> ilə eyni HTML-i
            alır.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="ƒ Dynamic">
            hər request-də render olunur. Log-lar hər dəfə server terminalında çıxır, cavabda isə{' '}
            <Code>Cache-Control: private, no-cache, no-store, max-age=0, must-revalidate</Code> olur.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Açar">
            <Code>cookies()</Code>, <Code>headers()</Code>, <Code>searchParams</Code>-ı await etmək,{' '}
            <Code>connection()</Code>. Route-un render-inin (page və ya layout) istənilən yerində birini çağırmaq onu
            çevirir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Bu default rejimdir (cacheComponents yoxdur). Render-i request datası oxumayan hər route static-dir.',
            'Request datası: cookies(), headers(), await olunmuş searchParams prop-u və connection().',
            'Layout da sayılır: layout-dakı dynamic çağırış altındakı bütün səhifələri dynamic edir.',
            'Static səhifənin nəticəsi build vaxtı donur: Date, Math.random() və fetch etdiyin data da daxil.',
            'Hər build-dən sonra route cədvəlini oxu. "Bu cache olunur?" sualının dürüst cavabı yalnız ○ və ƒ-dir.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Heç tərpənməyən vaxt">
            <Code>new Date()</Code> çap edən və başqa dynamic heç nəyi olmayan səhifə static-dir. Deployment yaşadıqca
            hər ziyarətçiyə build vaxtını göstərir. Vaxt hər request üçün olmalıdırsa, əvvəlcə{' '}
            <Code>connection()</Code>-u çağır.
          </Trap>
          <Trap title="searchParams-ı elan etmək onu oxumaq deyil">
            <Code>searchParams</Code>-ı destructure edib heç await etməyən səhifə yenə ○ kimi build olunur. Prop
            promise-dir; request yalnız onu await edəndə lazım olur.
          </Trap>
          <Trap title="Dynamic route-lar da build vaxtı log yaza bilər">
            Layout <Code>headers()</Code> çağıranda altındakı səhifə artıq render-ə başlamış ola bilər, ona görə onun
            log sətri route sonda ƒ olsa da build output-unda görünə bilər. Log-lara yox, cədvələ inan.
          </Trap>
          <Trap title="Konsol nəyi göstərir">
            Vaxtlar <Code>{'{build-time}'}</Code>, <Code>{'{t1}'}</Code>, <Code>{'{t2}'}</Code> ilə əvəz olunub və
            yalnız bu dərsə aid header-lər göstərilir. HTML-dəki <Code>{'<!-- -->'}</Code> React-in iki text node-u
            ayırmasıdır, sənin yazdığın şey deyil.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="page.tsx"
            question="Static, yoxsa dynamic, və hər request nə göstərir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Math.random() request datası deyil, ona görə səhifə build-də bir dəfə render olunur. Build log-undakı ədəd növbəti build-ə qədər hər ziyarətçinin gördüyü ədəddir."
          />
          <Quiz
            filename="layout.tsx"
            question="Səhifənin özü sadədir. Route cədvəli /shop/about haqqında nə deyir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Layout route-un render-inin hissəsidir və headers() oxuyur. Bu, bütün route-u dynamic edir. Səhifənin log-u yenə build output-unda görünür, çünki Next imtina etməzdən əvvəl o, layout-la yanaşı render olunmuşdu."
          />
          <Quiz
            filename="page.tsx"
            question="Səhifə searchParams qəbul edir. Static, yoxsa dynamic?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="searchParams promise-dir. Request-ə yalnız onu await etmək ehtiyac duyur, ona görə heç await etməyən səhifə digərləri kimi prerender olunur."
          />
        </div>
      </Section>
    </Article>
  )
}
