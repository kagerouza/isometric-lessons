import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "CSRF and SameSite". Technical terms (cookie, session, SameSite, Lax, Strict, site, origin,
 * token, header, request, form, POST, GET…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Bankda login olub',
    caption:
      'Oxucu localhost-dakı bankda daxil olur. Bank müqayisə üçün session kimi iki cookie qoyur: SameSite=None ilə a, SameSite=Lax ilə b. Əsl session a-dır.',
  },
  {
    title: 'Başqa sayt, hələ də login',
    caption:
      'Sonra oxucu 127.0.0.1-dəki hücumçu səhifəsini açır. Fərqli host fərqli site deməkdir, port eyni olsa belə. Bankın cookie-ləri jar-da qalır və localhost-a gedən request-ləri gözləyir.',
  },
  {
    title: 'Form özünü göndərir',
    caption:
      'Səhifədə action-u bankın /transfer-i olan form və onu dərhal submit edən script var. Oxucu yalnız səhifə yüklənməsini görür. Request 127.0.0.1-dən localhost-a gedir.',
  },
  {
    title: 'Brauzer cookie-ləri seçir',
    caption:
      'Brauzer hər request-ə, haradan başlamasından asılı olmayaraq, hədəfin cookie-lərini əlavə edir, SameSite qadağan etmirsə. a (None) gedir; b (Lax) qalır: Lax cross-site POST-ları ötürür.',
  },
  {
    title: 'Bank session görür',
    caption:
      'Request a=1 daşıyır, ona görə tam oxucunun istəyi kimi görünür. Bank 50 köçürür. Request-də onu hansı səhifənin göndərdiyini deyən heç nə yoxdur və bank heç yoxlamadı.',
  },
  {
    title: 'b niyə evdə qaldı',
    caption:
      'Lax cookie-ni same-site request-lərdə və başqa saytlardan top-level GET naviqasiyalarında göndərir, cross-site POST, iframe və fetch-lərdə heç vaxt. Strict: yalnız same-site. Session b olsaydı, bank 401 deyərdi.',
  },
  {
    title: 'Same site, same origin deyil',
    caption:
      'Site scheme və qeydiyyatlı domain-dir; port-lar və subdomain-lər sayılmır. localhost:3001-dəki və ya blog.bank.com-dakı səhifə bankla same-site-dır, ona görə Lax cookie-ləri də alır. SameSite yalnız başqa saytları dayandırır.',
  },
  {
    title: 'Bank token yoxlaması çıxarır',
    caption:
      'İndi hər transfer bankın session ilə saxladığı və öz form-larına qoyduğu secret-ə uyğun csrf sahəsi daşımalıdır. Hücumçunun səhifəsi yenə post edir; a yenə qoşulur.',
  },
  {
    title: 'Token yoxdur, transfer yoxdur',
    caption:
      'Saxta form-da csrf sahəsi yoxdur və hücumçu onu köçürmək üçün bankın səhifələrini oxuya bilmir: same-origin policy buna mane olur. Cookie kim olduğunu sübut edir; token isə bankın öz səhifəsinin istədiyini. 403.',
  },
  {
    title: 'Qapıda iki qıfıl',
    caption:
      'Session cookie-lərinə SameSite=Lax (və ya Strict) ver və nəyisə dəyişən hər request-də token-i və ya Origin header-ini yoxla. GET ilə heç vaxt state dəyişmə: Lax top-level GET-ləri buraxır.',
  },
]

export const legend = [
  'hücumçunun səhifəsi və onun request-i',
  'jar-dakı cookie, yerində olan yoxlama',
  'bankın pulu / vaxtında rədd olunub',
  'qoşulub gedən cookie / pul köçürülüb',
  'kənarda qalıb / tətbiq olunmayıb',
]

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Brauzer saytın cookie-lərini o sayta gedən hər request-ə əlavə edir, başqa saytın başlatdığı request-lər də
          daxil: form post, şəkil, link. Yalnız session cookie-yə güvənən server oxucunun öz klikini başqa yerdəki
          səhifənin brauzerə göndərtdiyi eyni request-dən ayıra bilmir. Bu <Term>cross-site request forgery</Term>-dir
          (CSRF). Hücumçu cookie-ni də, cavabı da heç görmür; ona yalnız yan təsir lazımdır. İki müdafiə birlikdə
          işləyir: cross-site request-lərdə evdə qalan cookie-lər və request-in saytın öz səhifəsindən gəldiyinin
          yoxlanması.
        </p>
        <KeyList>
          <KeyItem swatch="bg-macro" name="SameSite">
            cookie attribute-u. <Code>Strict</Code>: yalnız same-site request-lərdə. <Code>Lax</Code>: həm də başqa
            saytlardan top-level GET naviqasiyalarında, cross-site POST, iframe və fetch-lərdə heç vaxt.{' '}
            <Code>None</Code> (<Code>Secure</Code> tələb edir): həmişə.
          </KeyItem>
          <KeyItem swatch="bg-macro" name="Origin yox, site">
            site scheme və qeydiyyatlı domain-dir (<Code>bank.com</Code>). Port-lar və subdomain-lər sayılmır, ona görə{' '}
            <Code>localhost:3001</Code> və <Code>blog.bank.com</Code> bankla same-site-dır. Burada olduğu kimi{' '}
            <Code>localhost</Code> və <Code>127.0.0.1</Code> kimi fərqli host-lar fərqli site-lardır.
          </KeyItem>
          <KeyItem swatch="bg-micro" name="Token və ya Origin header-i">
            CSRF token server-in session ilə saxladığı və öz form-larına qoyduğu secret-dir; başqa saytlar onu oxuya
            bilmir. <Code>Origin</Code>-in (və ya <Code>Sec-Fetch-Site</Code>-ın) öz saytını göstərdiyini yoxlamaq onu
            göndərən brauzerlər üçün eyni işi görür.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'Session cookie-ləri HttpOnly, Secure və ən azı SameSite=Lax olur; başqa saytlardan gələn link-lərdə session-u itirmək olarsa, Strict.',
            'State dəyişən hər request route-larda ayrı-ayrı yox, middleware-də CSRF token-i və ya Origin header-ini yoxlayır.',
            'GET ilə heç vaxt state dəyişmə: Lax başqa saytlardan top-level GET naviqasiyalarında cookie göndərir, link-lər, şəkillər və prefetch-lər isə hamısı GET edir.',
            'Brauzer default-larına güvənmə: yaratdığın hər cookie-də SameSite-ı açıq qoy.',
            'Cookie yox, Authorization header ilə autentifikasiya olunan API-lər CSRF-ə açıq deyil, çünki brauzer o header-i özbaşına əlavə etmir.',
          ]}
        />
      </Section>

      <Section title="Bilməli olduğun tələlər">
        <Traps>
          <Trap title="CORS CSRF müdafiəsi deyil">
            CORS cavabı kimin oxuya biləcəyini idarə edir. Form post soruşmadan göndərilir və zərər kimsə nəyisə
            oxumazdan əvvəl dəyir. Web kursunda <LessonLink course="web" slug="cors">CORS</LessonLink>-a bax.
          </Trap>
          <Trap title="İdarə etmədiyin subdomain-lər">
            Same-site qeydiyyatlı domain-in hər subdomain-ini əhatə edir. User-content subdomain-i və ya orada unudulmuş
            marketinq səhifəsi Lax cookie-ləri qoşulmuş halda post edə bilər. SameSite olsa da token-ləri saxla.
          </Trap>
          <Trap title="XSS hər CSRF müdafiəsini keçir">
            Öz səhifəndə işləyən script same-site-dır və token-i form-dan oxuya bilər.{' '}
            <LessonLink course="sec" slug="xss">Əvvəl XSS-i düzəlt</LessonLink>.
          </Trap>
          <Trap title="Console nə göstərir">
            127.0.0.1-də bir Node server, headless Edge-də http://localhost (bank) və http://127.0.0.1 (hücumçu) kimi
            açılıb. Chromium http://localhost-da Secure cookie-ləri qəbul edir, <Code>SameSite=None</Code> burada TLS-siz
            belə işləyir. Output sabit qalsın deyə token sabitdir. Cookie əsasları{' '}
            <LessonLink course="web" slug="cookies">cookie-lər</LessonLink> dərsindədir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Blog eyni host-un başqa port-unda işləyir və banka post edir. Hansı cookie-lər çatır?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="localhost-dakı iki port iki origin, amma bir site-dır, ona görə post same-site-dır və Lax cookie gedir. SameSite öz saytındakı səhifələrə qarşı heç nə etmir; token və ya Origin yoxlaması edir."
          />
          <Quiz
            filename="predict.js"
            question="Cookie-nin SameSite attribute-u yoxdur və hücumçu login-dən saniyələr sonra post edir. Nə çatır?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Chromium SameSite-sız cookie-yə Lax kimi baxır, amma köhnə login axınları işləsin deyə onu ilk iki dəqiqə top-level cross-site POST-larda göndərir. Firefox və Safari default olaraq Lax-ı ümumiyyətlə tətbiq etmir. SameSite-ı özün qoy."
          />
          <Quiz
            filename="predict.js"
            question="Bunu approve edərdinmi? Transfer-lər GET-ə keçib, session cookie isə Lax-dır."
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="Xeyr. Lax başqa saytlardan top-level GET naviqasiyalarında cookie göndərir, ona görə link və ya location-u dəyişən script oxucu adından pul köçürür. State dəyişiklikləri token və ya Origin yoxlaması ilə POST-a (və ya PUT, DELETE-ə) aiddir."
          />
        </div>
      </Section>
    </Article>
  )
}
