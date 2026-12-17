import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "The Application panel: cookies and storage". Technical terms (cookie, HttpOnly, Secure,
 * SameSite, localStorage, storage, origin, session…) and code stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Üç Set-Cookie header-i',
    caption: 'Login response-u hər biri fərqli atributlu üç cookie təyin edir. Network-də login sətrinin Cookies tab-ı onları siyahıya alır və brauzerin saxlamaqdan imtina etdiklərini işarələyir.',
  },
  {
    title: 'JavaScript onlardan ikisini görür',
    caption: 'document.cookie lang və ab qaytarır. sid yoxdur və heç bir xəta bunu demir: HttpOnly cookie-lər sadəcə script-lərin oxuya biləcəyindən çıxarılır.',
  },
  {
    title: 'Application → Cookies üçünü də görür',
    caption: 'Cookies cədvəli sayt üçün hər cookie-ni, hər flag üçün bir sütunla siyahıya alır. Nəyin saxlandığını yoxlamaq yeri budur, çünki document.cookie sənə hər şeyi göstərə bilməz.',
  },
  {
    title: 'HttpOnly: saxlanıb, amma script-lər üçün yox',
    caption: 'sid-in HttpOnly sütununda işarə var. Brauzer onu saxlayır və göndərir, amma səhifədəki heç bir script onu oxuya bilmir, ona görə XSS bug-ı session-ı document.cookie ilə oğurlaya bilməz.',
  },
  {
    title: 'Session və ya Expires',
    caption: 'lang-ın Max-Age-i var, ona görə bitmə tarixi var və brauzer yenidən başladılanda da qalır. sid və ab-ın yoxdur: Expires sütununda Session onların brauzer bağlananda getdiyini bildirir.',
  },
  {
    title: 'Cookie-lər request-lərlə gedir',
    caption: 'Növbəti request, /api/me, üçünü də Cookie header-ində aparır, sid daxil. HttpOnly cookie-ni server-dən yox, yalnız JavaScript-dən gizlədir. SameSite=Strict onu yalnız başqa saytlardan gələn request-lərdə saxlayır.',
  },
  {
    title: 'Local storage cookie deyil',
    caption: 'theme Local storage-də yaşayır: origin üzrə, nəsə silənə qədər saxlanır, səhifədəki istənilən script oxuya bilir və heç vaxt server-ə göndərilmir. Application paneli entry-ləri yerindəcə dəyişməyə və silməyə imkan verir.',
  },
  {
    title: 'Clear site data',
    caption: 'Application → Storage → Clear site data yalnız bu origin üçün cookie-ləri, storage-i, cache-ləri və service worker-ləri silir. Cookie-ləri bir-bir silmək qalanını saxlayır və başqa bug kimi görünür.',
  },
]

export const legend = ['indi işdədir', 'sakit duran header və ya entry', 'saxlanıb, göndərilir, oxunur', 'script-lərdən gizlədilib', 'silinib, yoxdur']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          <Term>Application</Term> paneli brauzerin bir sayt üçün qovluq şkafıdır: cookie-lər, local və session storage,
          IndexedDB, Cache API, service worker-lər. Səhifənin JavaScript-i onun yalnız bir hissəsini görür (başlanğıc
          üçün, <Code>document.cookie</Code> HttpOnly cookie-ləri gizlədir), ona görə “istifadəçi login olub, amma app
          olmadığını deyir” olanda brauzerin əslində nə saxladığını bu paneldə tapırsan.
        </p>
        <KeyList>
          <KeyItem swatch="bg-micro" name="Cookies">
            hər flag ilə hər cookie üçün bir sətir: HttpOnly, Secure, SameSite, Expires, Domain, Path. Dəyəri dəyişmək
            üçün üstünə iki dəfə klik et, silmək üçün sətri seç və Delete bas.
          </KeyItem>
          <KeyItem swatch="bg-webapi" name="HttpOnly">
            saxlanır və göndərilir, amma script-lər üçün görünməzdir. Onu yalnız bu cədvəl və Network paneli göstərir.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Local və session storage">
            origin üzrə string key-value cütləri, səhifədəki istənilən script oxuya bilir və heç vaxt server-ə
            göndərilmir.
          </KeyItem>
          <KeyItem swatch="bg-neutral" name="Clear site data">
            Storage → Clear site data: bu origin üçün hər şey birdən, nəyi saxlamaq üçün checkbox-larla.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Cookies cədvəlini oxumaq">
        <p>
          Sidebar-da Cookies altında origin-i seç. Boş Expires sütunu <Code>Session</Code> oxunur: cookie brauzer
          session-ı ilə ölür. Gözlədiyin, amma tapa bilmədiyin cookie çox güman ki rədd edilib: onu təyin edən
          response-u Network-də aç, Cookies tab-ı: rədd edilmiş hər Set-Cookie vurğulanır, səbəb isə tooltip-indədir
          (http üzərindən Secure, uyğun gəlməyən Domain, Secure-suz SameSite=None). Tərsinə, eyni tab request-də
          göndərilmiş cookie-ləri siyahıya alır; kənarda qalanları və səbəbini görmək üçün “show filtered out request
          cookies”-i işarələ. Yuxarıdakı Storage bölməsi origin-in nə qədər yer tutduğunu göstərir. Hər flag-in nə
          demək olduğu və niyə mövcud olduğu{' '}
          <LessonLink course="web" slug="cookies">
            Web platform kursunun cookie dərsində
          </LessonLink>
          , storage API-ləri arasındakı seçim isə{' '}
          <LessonLink course="web" slug="browser-storage">
            browser storage dərsində
          </LessonLink>{' '}
          izah olunur.
        </p>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Brauzerin nə saxladığını bilmək üçün document.cookie-ni yox, Application → Cookies cədvəlini yoxla.',
            'Cookie yoxdursa, rədd edilmə səbəbi üçün Network-də Set-Cookie response-unun Cookies tab-ına bax.',
            'Session token-lərini HttpOnly cookie-lərdə saxla; localStorage-dəki hər şeyi səhifədəki hər script oxuya bilir.',
            '“Təzə istifadəçi” bug-larını bir cookie silməklə yox, Clear site data ilə təkrarla.',
            'Öz session-ını itirmədən təmiz profil lazım olanda incognito pəncərə işlət.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="Secure localhost-da işləyir, http üzərindən başqa heç yerdə">
            Chrome <Code>http://localhost</Code>-u secure context sayır, ona görə Secure cookie orada qalır və istənilən
            başqa http ünvanında rədd edilir. Quiz 1 eyni login-in <Code>shop.test</Code>-də cookie-sini itirdiyini
            göstərir.
          </Trap>
          <Trap title="JavaScript HttpOnly cookie-nin üstünə yaza bilməz">
            HttpOnly <Code>sid</Code> olanda <Code>document.cookie = 'sid=…'</Code> yazmaq səssizcə nəzərə alınmır.
            Logout server-də, onu expire edən Set-Cookie ilə olmalıdır.
          </Trap>
          <Trap title="Console-un göstərdiyi">
            Nümunə localhost:5300-də xidmət olunan kiçik saytdır və headless Edge-də açılır. <Code>run.js</Code> onu
            DevTools pəncərəsinin işlətdiyi Chrome DevTools Protocol üzərindən oxuyur: <Code>page.cookies()</Code>{' '}
            <Code>Network.getCookies</Code>-dir (Cookies cədvəli), <Code>page.clearSiteData()</Code> hər storage tipi ilə{' '}
            <Code>Storage.clearDataForOrigin</Code>-dir, request-in <Code>blockedCookies</Code>-i isə Cookies tab-ının
            xəbərdarlıqlarının arxasındakı <Code>Network.responseReceivedExtraInfo</Code> event-indən gəlir.{' '}
            <Code>browser ·</Code> ilə başlayan sətirlər səhifənin öz console mesajlarıdır.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Eyni Secure cookie http://localhost-da və http://shop.test-də təyin olunur. Hansı tab onu saxlayır?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="localhost secure context sayılır, ona görə Secure cookie saxlanır. Adi http üzərindən shop.test isə sayılmır, ona görə brauzer onu rədd edir və login response-u səbəbini qeyd edir: SecureOnly."
          />
          <Quiz
            filename="predict.js"
            question="Script HttpOnly session cookie-sini əvəz etməyə çalışır. Geri nə oxuyur və nə saxlanır?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Script sid-i görə bilmir və brauzer ona HttpOnly cookie-nin üstünə yazmağa icazə vermir, ona görə yazı heç nə etmir: document.cookie boşdur və cədvəldə hələ də sid=42 var."
          />
          <Quiz
            filename="predict.js"
            question="Bu PR-ı təsdiq edərdinmi? API token-ini localStorage-də saxlayır ki, app onu hər request-ə əlavə edə bilsin."
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Xeyr. Səhifədə işləyən istənilən script, analytics tag-i və ya inject olunmuş biri, onu bir ifadə ilə oxuyur. HttpOnly cookie token-i script-lərdən uzaq saxlayır; Security kursundakı XSS dərsinə bax."
          />
        </div>
      </Section>
    </Article>
  )
}
