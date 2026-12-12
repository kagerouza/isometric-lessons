import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "DOM XSS and sinks". Technical terms (hash, sink, innerHTML, textContent, element, text node,
 * event handler, URL, protocol, sanitiser, Trusted Types…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Hash-da payload olan link',
    caption:
      'Oxucu sayta aparan, sonu #<img src=x onerror=…> ilə bitən linkə klikləyir. # işarəsindən sonrakı hər şey brauzerdə qalır: server-dən / istənilir və o payload-u heç görmür.',
  },
  {
    title: 'URL-dən geri oxunur',
    caption:
      'Səhifə oxucunu adı ilə salamlamaq üçün location.hash-i oxuyur. Brauzer dırnaqları və mötərizələri percent-encode edib; decodeURIComponent onları orijinal simvollara qaytarır.',
  },
  {
    title: 'innerHTML onu parse edir',
    caption:
      'innerHTML-ə mənimsətmək string üzərində HTML parser-i işlədir. Tag-dən əvvəlki mətn text node olur; <img src=x onerror=…> isə əsl event handler-i olan əsl element-ə çevrilir.',
  },
  {
    title: 'Element peyda oldu',
    caption: 'p#a-nın indi bir child element-i var: şəkil. Hələ heç nə işləməyib; handler şəklin uğursuz olmasını gözləyir.',
  },
  {
    title: 'textContent onu mətn saxlayır',
    caption:
      'textContent heç vaxt parse etmir. Bütün string mötərizələri ilə birlikdə bir text node olur və p#b-nin heç bir child element-i yoxdur.',
  },
  {
    title: 'Oxucu simvolları görür',
    caption:
      'b payload-u adi mətn kimi göstərir. Düzgün nəticə budur: qəribə, zərərsiz və insanın yazdığının eynisi.',
  },
  {
    title: 'Şəkil yüklənmir, onerror işləyir',
    caption:
      'x üçün request şəkil qaytarmır, error event-i baş verir və hücumçunun kodu saytın səhifəsində işləyir: DOM-u və HttpOnly olmayan cookie-ləri oxuya, API-ni oxucu kimi çağıra bilər.',
  },
  {
    title: 'Sink-ləri tap',
    caption:
      'innerHTML, outerHTML, insertAdjacentHTML, document.write, eval və javascript: URL-ləri string-i koda çevirir. Onlara yalnız öz string-lərini ver; istifadəçi mətnini textContent ilə qoy.',
  },
]

export const legend = [
  'URL, oxucunun açdığı kimi',
  'səhifənin öz element-ləri',
  'text node: göstərilir, heç vaxt işləmir',
  'URL-dən gələn markup / onun əlində',
  'toxunulmayıb',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>DOM XSS</Term> tamamilə brauzerdə baş verir. Səhifənin öz JavaScript-i hücumçunun idarə etdiyi dəyəri
          götürür (URL-in hash-i və ya query-si, <Code>postMessage</Code> datası, saxlanmış ayar) və onu{' '}
          <Term>sink</Term>-ə yazır: string-i HTML kimi parse edən və ya kod kimi işlədən API-yə. Server payload-u heç
          görməyə bilər, ona görə server tərəfdə escape və request log-ları onu buraxır. Vacib olan string-in sink ilə
          görüşdüyü sətirdir.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="Parse edən sink-lər">
            <Code>innerHTML</Code>, <Code>outerHTML</Code>, <Code>insertAdjacentHTML</Code>,{' '}
            <Code>document.write</Code>, jQuery-nin <Code>.html()</Code> və <Code>$(string)</Code>-i. Bu yolla qoyulan{' '}
            <Code>{'<script>'}</Code> işləmir, amma event handler-i olan element işləyir.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="İşlədən sink-lər">
            <Code>eval</Code>, <Code>new Function</Code>, <Code>setTimeout(string)</Code> və URL-lər:{' '}
            <Code>javascript:…</Code> olan <Code>href</Code> və ya <Code>location</Code> açılanda onu işlədir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Təhlükəsiz yollar">
            <Code>textContent</Code>, URL olmayan attribute-larda <Code>setAttribute</Code>, <Code>createElement</Code>,
            link-lər üçün isə protocol-unun <Code>http:</Code> və ya <Code>https:</Code> olduğunu yoxladığın URL.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="React sənin üçün nə edir">
        <p>
          React text child-ları və attribute dəyərlərini HTML parse etməklə yox, DOM API-ləri ilə qoyur, ona görə{' '}
          <Code>{'<p>{name}</p>'}</Code>, <Code>name</Code>-də nə olursa olsun, təhlükəsizdir. React 19 həmçinin{' '}
          <Code>href</Code>-dəki <Code>javascript:</Code> URL-ini{' '}
          <Code>React has blocked a javascript: URL</Code> atan URL ilə əvəz edir; əvvəlki versiyalar yalnız
          xəbərdarlıq edirdi. Qaçış qapısı <Code>dangerouslySetInnerHTML</Code>-dir, o da başqa adla innerHTML-dir: nə
          versən parse edir. <Code>innerHTML</Code>-ə birbaşa toxunan ref-lər React-i tamamilə keçir.
        </p>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'İstifadəçi mətnini səhifəyə innerHTML ilə yox, textContent (və ya framework-ün text binding-i) ilə qoy.',
            'location, document.referrer, postMessage datası, localStorage və window.name-i etibarsız input say.',
            'Input-dan gələn URL-i href və ya redirect kimi işlətməzdən əvvəl new URL() ilə parse et və yalnız http: və https:-ə icazə ver.',
            'İstifadəçilərin HTML-i render olunmalıdırsa, onu DOMPurify ilə təmizlə və nəticəni başqa sink-lərdən uzaq saxla.',
            'Approve etməzdən əvvəl diff-də innerHTML, dangerouslySetInnerHTML, insertAdjacentHTML, eval və javascript: axtar.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Trusted Types">
            Chromium brauzerləri CSP vasitəsilə <Code>{"require-trusted-types-for 'script'"}</Code> tətbiq edə bilir:
            onda sink-lərə string mənimsətmələri sənin yazdığın policy-dən keçməyibsə, xəta atır. Bu hər sink-i görünən,
            review oluna bilən çağırışa çevirir.
          </Trap>
          <Trap title="Encoding escape deyil">
            Hash percent-encode olunmuş gəldi və kod onu decode edənə qədər təhlükəsiz görünür.{' '}
            <Code>encodeURIComponent</Code> mətni HTML-in yox, URL-in içində təhlükəsiz edir.
          </Trap>
          <Trap title="Console nə göstərir">
            Səhifə http://localhost üzərindən verilir və headless Edge-də açılır. Oxucunun kliklədiyi linki təmsil etmək
            üçün öz hash-ini <Code>history.replaceState</Code> ilə qoyur. Handler-in sətri sonda çap olunur, çünki
            şəklin error event-i script bitəndən sonra baş verir. Server-dən gələn stored XSS{' '}
            <LessonLink course="sec" slug="xss">əvvəlki dərsdədir</LessonLink>.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.html"
            question="İki string innerHTML ilə daxil olur. Nə log olunur?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="innerHTML-in yaratdığı script element artıq başlamış kimi işarələnir, ona görə heç vaxt işləmir. img adi element-dir: x-i istəyir, uğursuz olur və onun onerror-u cari script bitəndən sonra işləyir. Script tag-lərini bloklamaq kifayət deyil."
          />
          <Quiz
            filename="predict.html"
            question="İstifadəçi bio-ları üçün bu sanitiser-i approve edərdinmi?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Xeyr. Regex innerHTML-in onsuz da işlətməyəcəyi script tag-lərini silir, handler-i olan img-i isə saxlayır. Kod işlədən onlarla başqa element və attribute var; DOMPurify işlət və ya bio-nu mətn kimi render et."
          />
          <Quiz
            filename="predict.html"
            question="?next= linki Back düyməsinə çevrilir. Nə log olunur?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="safe() URL-in http və ya https olmadığını düz deyir, amma kod heç kim yoxlamamış href-i qoyur və klikləyir. javascript: URL-ini açmaq onu işlədir, ona görə ran çıxır. Əvvəl protocol-u yoxla, uğursuz olanda isə sabit path-ə qayıt."
          />
        </div>
      </Section>
    </Article>
  )
}
