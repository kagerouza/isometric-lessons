import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Errors and control flow". Technical terms (throw, redirect, notFound,
 * error boundary, layout, page, segment, digest, status, try/catch, client component…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Bir ağac, iki boundary',
    caption:
      'posts/-da not-found.tsx, dash/stats/-da isə error.tsx var. Hər biri ağacın altındakı hissəsini bürüyür, rendering ətrafında try/catch kimi.',
  },
  {
    title: 'GET /posts/1 render olunur',
    caption: 'id 1-dir: heç bir guard işə düşmür, log sətri işləyir və page başlığını 200 status ilə qaytarır.',
  },
  {
    title: 'redirect() throw edir',
    caption:
      'GET /posts/old. redirect() qayıtmır: hədəfi və status-u digest-ində kodlayan xüsusi error throw edir. Bu page-in render-i 4-cü sətirdə dayanır.',
  },
  {
    title: 'Next onu yuxarıda tutur: 307',
    caption:
      'Onu nə error.tsx, nə də not-found.tsx saxlayır. Next onu layout-larının üstündə tutur və Location header-li 307-yə çevirir. Body boş error shell-dir, page-dən heç nə yoxdur.',
  },
  {
    title: 'Ondan sonrakı kod heç vaxt işləmir',
    caption:
      'Server heç vaxt "rendering post old" log etmir: 6-cı sətrə çatılmadı. Brauzer Location-un ardınca gedir və log sətri yalnız /posts/1 üçün görünür.',
  },
  {
    title: 'try/catch redirect-i udur',
    caption:
      "/trap page-ində redirect('/posts/1')-i try/catch-ə bük: catch message-i NEXT_REDIRECT olan Error alır, Next-ə heç nə çatmır və page 200 \"still here\" ilə cavab verir.",
  },
  {
    title: 'notFound() da throw edir',
    caption: 'GET /posts/2. notFound() başqa xüsusi error throw edir, digest NEXT_HTTP_ERROR_FALLBACK;404. Yenə altındakı log sətri heç vaxt işləmir.',
  },
  {
    title: 'Ən yaxın not-found.tsx, əsl 404',
    caption:
      'posts/-dakı not-found.tsx onu tutur və root layout-un içində render olunur. Status əsl 404-dür, Next isə noindex robots tag-i əlavə edir.',
  },
  {
    title: 'Nested segment-də əsl error',
    caption: 'GET /dash/stats. dash layout menyusunu render edir, sonra stats page-i adi Error throw edir.',
  },
  {
    title: 'error.tsx tutur, layout qalır',
    caption:
      'Ən yaxın error.tsx yalnız stats page-ini əvəz edir. dash layout-u və onun Menu-su qalır. Status 500-dür və client component olan error.tsx brauzerdə render olunur.',
  },
  {
    title: 'Server əsl error-u log edir',
    caption: 'next start message-i və stack-i, üstəlik digest-i çap edir: bu log entry-sini istifadəçinin gördüyü ilə bağlayan hash.',
  },
  {
    title: 'Brauzer əvəzedici alır',
    caption:
      'Brauzerdə error.message "db password wrong" deyil. Bu React-in minified error #441-idir, ümumi "production-da gizlədilib" mesajı. Server log-u ilə yalnız digest üst-üstə düşür.',
  },
  {
    title: 'next dev-də mesajı görürsən',
    caption:
      'Development server debug edə biləsən deyə əsl mesajı göndərir. Ona arxalanma: production-da digest-i log et və error-u server-də axtar.',
  },
]

export const legend = ['render / control-flow throw', 'brauzerə göndərilib', 'hər request-də / əsl error', 'boş / udulub', 'yolda olan error']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Route-u render etmək bir böyük funksiya çağırışıdır və Next ondan tez çıxmaq üçün <Term>throw</Term> işlədir.{' '}
          <Code>redirect()</Code> və <Code>notFound()</Code> <Code>NEXT_REDIRECT;replace;/posts/1;307;</Code> kimi
          digest daşıyan xüsusi error-lar throw edir. Next onları tanıyır və status koduna çevirir. Throw etdiyin hər başqa
          şey əsl error-dur və onun üstündəki ən yaxın <Code>error.tsx</Code> onu tutur.
        </p>
        <KeyList>
          <KeyItem swatch="bg-stack" name="Control-flow throw-ları">
            <Code>redirect()</Code> 307 və Location olur; <Code>notFound()</Code> 404 olur və ən yaxın{' '}
            <Code>not-found.tsx</Code>-i render edir. Onların return type-ı <Code>never</Code>-dir.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="Əsl error-lar">
            status 500. Sınan segment-in üstündəki ən yaxın <Code>error.tsx</Code> həmin segment-i əvəz edir; yuxarıdakı
            layout-lar render olunmağa davam edir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Brauzerin öyrəndiyi">
            production-da yalnız ümumi mesaj və <Code>digest</Code>. Server log-unda eyni digest ilə əsl mesaj var.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'redirect() və notFound() throw edir. Onlardan sonrakı kod heç vaxt işləmir, ona görə return lazım deyil.',
            'Onların ətrafındakı try/catch xüsusi error-u tutur. catch-də əvvəlcə unstable_rethrow(e) çağır və ya onları try-dan kənarda saxla.',
            'notFound() ən yaxın not-found.tsx-i əsl 404 status ilə render edir; heç biri yoxdursa, Next-in default 404 səhifəsini.',
            'error.tsx client component olmalıdır. O öz segment-inin page-ini və children-ını bürüyür, eyni segment-in layout-unu yox.',
            'Server component-dəki error brauzerə ümumi mesaj və digest kimi çatır; server əsl mesajı eyni digest ilə log edir.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Hər şeyi tutan try/catch redirect-ləri udur">
            Bütöv data blokunu try/catch-ə büküb “yüklənmədi” log etmək <Code>NEXT_REDIRECT</Code>-i də tutur. Onda page
            catch-dən sonra nə gəlirsə, onunla 200 qaytarır. catch-in ilk sətri kimi <Code>unstable_rethrow(e)</Code> işlət.
          </Trap>
          <Trap title="error.tsx öz layout-unu əhatə etmir">
            <Code>app/shop/layout.tsx</Code>-dəki throw <Code>app/shop/error.tsx</Code>-i keçir və bir yuxarıdakı
            boundary-yə gedir. Heç biri yoxdursa, istifadəçi Next-in daxili “This page couldn’t load” ekranını digest ilə
            görür.
          </Trap>
          <Trap title="error.message-i istifadəçiyə göstərmə">
            Production-da o sənin mətnin yox, React-in minified error #441-idir, development-də isə sirr saxlaya bilən xam
            mesajındır. Öz mətnini və digest-i göstər; digest-i server log-unda axtar. Bu dərsdəki digest dəyərləri
            placeholder-dir: error və build ilə dəyişirlər.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="page.tsx"
            question="catch indi unstable_rethrow çağırır. curl nə alır?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="unstable_rethrow Next-in öz control-flow error-larını yenidən throw edir, başqalarına isə heç nə etmir. NEXT_REDIRECT error-u log sətrindən əvvəl catch-dən çıxır və Next redirect ilə cavab verir."
          />
          <Quiz
            filename="layout.tsx"
            question="Layout throw edir, error.tsx isə düz yanındadır. İstifadəçi nə görür?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="error.tsx öz segment-inin layout-unun children-ını bürüyür, layout-un özünü yox. Throw bir yuxarıdakı boundary-yə qaçır; heç biri yoxdur, ona görə Next 500 status ilə daxili error səhifəsini göstərir."
          />
          <Quiz
            filename="terminal"
            question="posts/not-found.tsx olmadan /posts/2 nə göstərir?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="notFound() ağacda yuxarı gedərək ən yaxın not-found.tsx-i axtarır. Nə posts/-da, nə app/-da yoxdur, ona görə Next default not-found səhifəsini render edir. Status yenə əsl 404-dür."
          />
        </div>
      </Section>
    </Article>
  )
}
