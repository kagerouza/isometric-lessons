import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "SSR and hydration". Technical terms (SSR, hydration, setup, render, request, module, DOM,
 * mismatch, listener…) and code stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Process-ə bir dəfə yaradılan state',
    caption:
      'visits server bu faylı ilk dəfə import edəndə yaradılır. Server process-i minlərlə request boyu işləyir, ona görə bu tək ref hamısı tərəfindən bölüşülür.',
  },
  {
    title: 'setup server-də işləyir',
    caption:
      'renderToString setup-ı və render-i işlədir, başqa heç nə. onMounted qeyd olunur, amma orada heç vaxt işləmir: mount ediləcək DOM yoxdur. setup-dakı kod hər iki tərəfdə işləməlidir.',
  },
  {
    title: 'Birinci request: Ana',
    caption: 'Hər request createSSRApp-dan təzə app alır, deməli öz komponent instance-larını. setup visits-i 1 edir və HTML visit 1 deyir.',
  },
  {
    title: 'İkinci request birincini görür',
    caption:
      'Ben-in request-i yeni app alır, amma visits app-da yox, module-da yaşayır. O artıq 1-dir, ona görə Ben-in səhifəsi visit 2 deyir. Sayğacı user object-i ilə əvəz et və kiminsə data-sını sızdırırsan.',
  },
  {
    title: 'İki adi string',
    caption:
      'renderToString listener-siz və state-siz HTML verir. Düymə server yazır və hələ heç nə etmir; real saytda istifadəçi səhifəni artıq oxuya bilir.',
  },
  {
    title: 'Brauzer HTML-i alır',
    caption: 'Səhifə Ben-in HTML-i kimi gəlir. btn server-də render olunmuş düyməni saxlayır ki, sonra yoxlaya bilək.',
  },
  {
    title: 'Hydration uyğunsuzluq tapır',
    caption:
      'Hydration setup-ı brauzerdə yenidən işlədir və mövcud DOM-u yaratmaq əvəzinə gəzir. Burada visits 3 oldu; real brauzer 0-dan başlayır və 1 deyir. Hər halda mətn fərqlidir: Vue xəbərdarlıq edir və onu client-in dəyərinə patch edir.',
  },
  {
    title: 'İndi interaktivdir',
    caption: 'Hydration click listener-ini bağladı və onMounted yalnız brauzerdə işlədi. Klik label-i dəyişir və düymə clicked yazır.',
  },
  {
    title: 'Eyni DOM node',
    caption:
      'Düymə server-in göndərdiyi düymədir: hydration node-ları yenidən qurmur, mənimsəyir. Ona görə HTML client-in render edəcəyi ilə üst-üstə düşməlidir və state server-dən gəlməlidir.',
  },
]

export const legend = ['indi işləyir', 'sakit duran state və ya HTML', 'render olunub, hydrate olunub, interaktiv', 'request-lər arasında sızıb, uyğunsuz', 'statik HTML, hələ handler yoxdur']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Server rendering komponentlərini iki dəfə işlədir. Server-də <Code>renderToString</Code> hər{' '}
          <Code>setup</Code>-ı və render-i bir dəfə işlədir və HTML qaytarır: DOM yoxdur, mounted hook-lar yoxdur,
          watcher-lər işə düşmür. Brauzerdə <Term>hydration</Term> <Code>setup</Code>-ı yenidən işlədir və artıq orada olan
          HTML-i gəzir, heç nə yaratmadan hər node-u mənimsəyir və listener-ləri bağlayır. Bu yalnız brauzer server-in
          render etdiyini dəqiq təkrarlayanda işləyir. React kursunun hydration dərsi eyni müqavilədir; Nuxt bunu sənin
          üçün quran Vue framework-üdür.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="Bir process, çox request">
            server-də module səviyyəli state hər request tərəfindən bölüşülür. Request-ə aid state app-a gedir: app-ı,
            pinia-nı və router-i request handler-in içində yarat.
          </KeyItem>
          <KeyItem swatch="bg-neutral" name="Əvvəl HTML">
            istifadəçi səhifəni hər hansı JavaScript işləməzdən əvvəl görür, amma hydration-a qədər o heç nə etmir.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Yenidən qurma, mənimsə">
            hydration server-in DOM node-larını saxlayır və onlara davranış əlavə edir.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Eyni giriş, eyni çıxış">
            brauzerə server-in data-sı (səhifəyə serialize olunmuş) və eyni cür render edən kod lazımdır: render zamanı
            təsadüfi id, vaxt və yalnız brauzerə aid şaxələr olmamalıdır.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'App-ı, pinia store-u və router-i hər request üçün yarat; istifadəçi haqqında heç nəyi module dəyişənlərində saxlama.',
            'Server-in işlətdiyi state-i brauzerə göndər (Pinia: pinia.state.value-nu serialize et) və client-i ondan başlat.',
            'Id-lər üçün sayğac yox, useId() işlət; render zamanı Date.now(), Math.random() və locale-dan asılı formatlamadan qaç.',
            'Yalnız brauzerə aid işi (window, localStorage, ölçmə) yalnız brauzerdə işləyən onMounted-a qoy.',
            'Hydration mismatch xəbərdarlığına bug kimi bax: Vue mətni patch edir, amma istifadəçi əvvəlcə səhv dəyəri gördü.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="Server-də watcher-lər">
            Immediate olmayan <Code>watch</Code> SSR zamanı heç vaxt işə düşmür, <Code>onMounted</Code> da heç vaxt
            işləmir. Data yükləmək üçün onlara güvənən kod server-də boş state render edir.
          </Trap>
          <Trap title="Production daha az deyir">
            Production-da Vue <Code>__VUE_PROD_HYDRATION_MISMATCH_DETAILS__</Code> ilə build etməsən, təfərrüatsız yalnız
            Hydration completed but contains mismatches log edir. Mismatch-ləri development-də tut.
          </Trap>
          <Trap title="Async setup gözlənilir">
            <Code>renderToString</Code> <Code>async setup()</Code>-ı gözləyir, ona görə yavaş data bütün səhifəni
            gecikdirir. Paralel fetch et və ya <Code>renderToWebStream</Code> ilə stream et.
          </Trap>
          <Trap title="Console nə göstərir">
            Nümunə Node-da real Vue 3.5 ilə işləyir. Server və “brauzer” (jsdom) bir process-i bölüşür, ona görə brauzer
            hissəsi visits-i artıq 2 görür; real brauzer 0-dan başlayır. Vue-nun xəbərdarlıqları yalnız ilk sətrini
            göstərir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Bu field-i approve edərdinmi? Server onu render edir, sonra brauzer hydrate edir. Nə çap olunur?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Xeyr. Sayğac module-da yaşayır, ona görə ikinci render f2 alır, HTML isə f1 deyir: hər iki elementdə attribute mismatch. Real server-də sayğac request-lər boyu artmağa davam edir. Hər iki tərəfdə eyni id verən useId() işlət."
          />
          <Quiz
            filename="predict.js"
            question="setup log edir, onMounted və watch qeyd edir, sonra n-i dəyişir. Server nə çap edir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Server-də yalnız setup və render işləyir. onMounted heç vaxt işə düşmür, watcher-lər trigger olmur, ona görə changed və mounted heç vaxt çap olunmur. HTML-də n-in render zamanı olan dəyəri var: 2."
          />
          <Quiz
            filename="predict.js"
            question="Price-ın async setup-ı var və Suspense yoxdur. renderToString nə qaytarır?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="renderToString string-i bitirməzdən əvvəl hər async setup-ı gözləyir, ona görə qiymət HTML-dədir. Brauzerdə isə eyni komponentə yenə Suspense lazım olardı."
          />
        </div>
      </Section>
    </Article>
  )
}
