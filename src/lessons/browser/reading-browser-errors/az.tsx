import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Reading the browser's errors". Technical terms (CORS, CSP, MIME type, promise, header,
 * directive, origin, inline script, fetch, catch…), code and console output stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Uncaught (in promise)',
    caption: 'Promise reject oldu və task-ın sonuna qədər onun üçün heç bir .catch yox idi. DevTools onu qırmızı, “(in promise)” ilə çap edir: sinxron throw sadəcə “Uncaught” deyərdi.',
  },
  {
    title: 'Tutulub: səssizlik',
    caption: '.catch-i olan eyni rejection heç nə çap etmir. Yəni “Uncaught (in promise)” heç vaxt xətanın özü haqqında deyil; xətanın gedəcək yeri olmadığını deyir. Heç kimin await etmədiyi promise-i tap.',
  },
  {
    title: '404 olan MIME xətası',
    caption: '“Refused to execute script … MIME type (\'text/html\')” server konfiqurasiyası problemi kimi səslənir. Burada fayl yoxdur: 404 səhifəsi HTML-dir, nosniff isə brauzerə təxmin etməməyi deyir.',
  },
  {
    title: 'CSP: directive-i adlandırır',
    caption: 'Inline script heç işləmədi. Mesaj onu bloklayan directive-i, script-src *-ı adlandırır və ona icazə verməyin üç yolunu sadalayır: unsafe-inline, hash və ya nonce.',
  },
  {
    title: 'Policy haradan gəlib',
    caption: 'Policy document-in response header-idir, ona görə Network → document → Headers onu göstərir. Hətta * hər host-a icazə verir, amma inline koda yox: policy yalnız sadaladığı qədər genişlənir.',
  },
  {
    title: 'CORS: səbəb console-dadır',
    caption: 'localhost-dakı səhifə api.test-dən data istədi. Cavabda Access-Control-Allow-Origin yox idi, ona görə brauzer onu kodundan gizlətdi. Mesaj məhz hansı header-in çatışmadığını deyir.',
  },
  {
    title: 'Kodun “Failed to fetch” görür',
    caption: 'catch TypeError: Failed to fetch alır, CORS, rədd edilmiş qoşulma və ya qopmuş şəbəkə üçün eyni mesaj. JavaScript-ə səbəb deyilmir; yalnız console və Network paneli bilir.',
  },
  {
    title: 'Server bunu başqa cür gördü',
    caption: 'Server api.test/prices-a 200 ilə cavab verdi: request çatdı və uğurlu oldu. CORS brauzerdə, cavabdan sonra tətbiq olunur. chart.js isə həqiqətən 404 idi. Birini günahlandırmazdan əvvəl hər iki tərəfi yoxla.',
  },
]

export const legend = ['indi işdədir', 'sakit duran fayl və ya cavab', 'işlədi, icazə verildi, tutuldu', 'bloklandı və ya uğursuz oldu', 'hələ çatılmayıb']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Bəzi xətalar sənin kodundan gəlir; çoxu isə kodunun görmədiyi qaydanı tətbiq edən <Term>brauzer</Term>-dən.
          Brauzer nəyisə bloklayanda (cross-origin cavab, inline script, yanlış tipli fayl) səbəbi Console-a yazır və
          adətən JavaScript-inə faydalı heç nə demir. Ona görə Console-dakı qırmızı sətir çox vaxt səbəbin yazıldığı yeganə
          yerdir və o dəqiqdir: yoxladığı header-i, directive-i və ya tipi adlandırır.
        </p>
        <KeyList>
          <KeyItem swatch="bg-webapi" name="Uncaught (in promise)">
            promise reject olub və vaxtında handler qoşulmayıb. Bug içindəki xəta (yalnız) deyil, çatışmayan await və ya
            catch-dir.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="CORS">
            “blocked by CORS policy: No 'Access-Control-Allow-Origin' header…”. Server cavab verib; brauzer cavabı
            gizlədib. Düzəliş digər server-də header-dir.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="CSP">
            “violates the following Content Security Policy directive…”. Directive-i adlandırır; policy document-dəki
            header-dir (və ya meta tag).
          </KeyItem>
          <KeyItem swatch="bg-neutral" name="MIME type">
            “Refused to execute script … MIME type ('text/html')”. Adətən 404 və ya script gözlənilən yerdə HTML verən SPA
            fallback-i.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Brauzer xətasını oxumaq">
        <p>
          İlk üç sözü yox, bütöv sətri oxu. Sonra Network panelini aç və adı çəkilən request-ə klik et: status, response
          header-ləri və Content-Type hansı tərəfi düzəltməli olduğunu deyir. Status 200 ilə CORS xətası server-in
          işlədiyini və yalnız header-ə ehtiyacı olduğunu bildirir; 404 və ya 500-də CORS xətası çox vaxt xəta
          səhifəsində adi cavabdakı header-in olmadığını bildirir, ona görə əvvəl xətanı düzəlt. Module script MIME halı
          üçün öz ifadəsini alır: “Expected a JavaScript module script but the server responded with a MIME type of
          "text/html"”, köhnə chunk-ı silən deploy üçün tipikdir. Mixed content (<Code>https:</Code> səhifədən{' '}
          <Code>http:</Code> request) hər iki URL-i adlandıran mesajla bloklanır. CORS və CSP-nin nəyə icazə verdiyi və
          niyə{' '}
          <LessonLink course="web" slug="cors">
            CORS
          </LessonLink>{' '}
          və{' '}
          <LessonLink course="web" slug="csp">
            CSP
          </LessonLink>{' '}
          dərslərində, xətalarını itirən promise-lər isə{' '}
          <LessonLink course="debug" slug="lost-errors">
            itən xətalar
          </LessonLink>{' '}
          dərsindədir.
        </p>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Console sətrini sonuna qədər oxu: brauzerin yoxladığı header-i, directive-i və ya tipi adlandırır.',
            'Kodu dəyişməzdən əvvəl request-i Network-də aç: status və header-lər hansı tərəfin səhv olduğunu deyir.',
            'CORS-u cavab verən server-də, dəqiq origin ilə düzəlt; heç vaxt mode: “no-cors” ilə yox.',
            'CSP-ni unsafe-inline əlavə etməklə yox, inline kodu fayla köçürməklə (və ya nonce əlavə etməklə) düzəlt.',
            '“Failed to fetch”-i tutduğun yerdə real xətanı log et, istifadəçiyə isə “naməlum xəta” yox, şəbəkənin uğursuz olduğunu de.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="“Failed to fetch” hər şeyi gizlədir">
            CORS, DNS xətası, rədd edilmiş qoşulma, ad blocker və offline olmaq koduna eyni{' '}
            <Code>TypeError: Failed to fetch</Code> kimi çatır. Bu qəsdəndir: brauzer səhifəyə cross-origin request-in niyə
            uğursuz olduğunu demir. Error tracker-lər yalnız bu sətri toplayır, ona görə Console açıq halda təkrarla.
          </Trap>
          <Trap title="no-cors düzəliş deyil">
            <Code>mode: 'no-cors'</Code> xətanı yox edir və sənə <Code>opaque</Code> cavab verir: status 0, boş body. Kodun
            sonra, səbəbdən daha uzaqda uğursuz olur (quiz 3).
          </Trap>
          <Trap title="Gec handler-lər tutulmamış sayılır">
            Rejection task handler-siz bitəndə bildirilir: <Code>unhandledrejection</Code> işə düşür və error tracker-lər
            onu göndərir. <Code>.catch</Code>-i sonra, başqa şeyə <Code>await</Code>-dən sonra və ya{' '}
            <Code>setTimeout</Code>-da qoşmaq bunu geri almır.
          </Trap>
          <Trap title="Console-un göstərdiyi">
            Nümunə headless Edge-də localhost:5300-də işləyir; api.test eyni server-dəki ikinci origin-dir.{' '}
            <Code>browser · error ·</Code> ilə başlayan sətirlər səhifənin console-unun Chrome DevTools Protocol üzərindən
            aldığıdır: tutulmamış xətalar və rejection-lar üçün <Code>Runtime.exceptionThrown</Code>, brauzerin öz CORS,
            CSP və MIME mesajları üçün <Code>Log.entryAdded</Code>, yalnız birinci sətir. <Code>served()</Code> test
            server-inin öz log-udur, DevTools-da belə şey yoxdur.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="api.test indi Access-Control-Allow-Origin göndərir. Səhifə nə çap edir?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="Header ilə brauzer səhifəyə cavabı oxumağa icazə verir, ona görə data gəlir və heç bir xəta çap olunmur. * public data üçün uyğundur; cookie ilə olan hər şey üçün əvəzində dəqiq origin-i (http://localhost:5300) göndər."
          />
          <Quiz
            filename="predict.js"
            question="save() iki dəfə reject olur: bir dəfə catch ilə, bir dəfə catch-siz. Console nəyi, hansı sıra ilə göstərir?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Tutulan rejection öz catch-ini microtask-da işlədir. Tutulmayan isə microtask-lar bitəndən və heç kim ona sahib çıxmayandan sonra bildirilir, ona görə ikinci, önündə “Uncaught (in promise)” ilə çap olunur."
          />
          <Quiz
            filename="predict.js"
            question="Bu PR-ı təsdiq edərdinmi? CORS xətasını mode: 'no-cors' ilə düzəldir."
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Xeyr. CORS sətri yox olub, amma cavab opaque-dir: status 0, oxunan body yoxdur, ona görə r.json() səbəbin yaxınlığına belə işarə etməyən parse xətası ilə uğursuz olur. Düzəliş api.test-də Access-Control-Allow-Origin-dir."
          />
        </div>
      </Section>
    </Article>
  )
}
