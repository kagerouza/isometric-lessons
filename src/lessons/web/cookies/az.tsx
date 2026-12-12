import type { StepCopy } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { quizzes } from './quizzes'

/*
 * Azerbaijani copy for "Cookies and sessions". Technical terms (cookie, cookie jar, Set-Cookie, header, request,
 * response, session, HttpOnly, Secure, Path, SameSite, Max-Age, secure context, document.cookie…) stay in English.
 */

export const steps: StepCopy = [
  {
    title: 'Səhifə dörd Set-Cookie header ilə gəlir',
    caption:
      'GET /-in response-u dörd Set-Cookie header daşıyır. Hər birini atributları ilə birlikdə localhost üçün cookie jar-a sənin JavaScript-in yox, brauzer yerləşdirir.',
  },
  {
    title: 'Adi cookie',
    caption:
      'theme=dark-ın atributu yoxdur: bu sayta gedən hər request ilə göndərilir, script-lər isə onu oxuya və üzərinə yaza bilər. Brauzer session-u bitənə qədər yaşayır.',
  },
  {
    title: 'HttpOnly onu script-lərdən gizlədir',
    caption:
      'sid=42 session id-dir. HttpOnly onu document.cookie-dən kənarda saxlayır, ona görə səhifəyə inject olunmuş script onu oxuyub başqa yerə göndərə bilməz. Request-lər onu yenə də daşıyır.',
  },
  {
    title: 'Path onun hara getdiyini məhdudlaşdırır',
    caption:
      'csrf=x9-un Path=/api-si var: o, yalnız /api və aşağısına gedən request-lərlə gedir. /-dəki script də onu görmür, çünki document.cookie səhifənin öz path-ini izləyir.',
  },
  {
    title: 'Secure, və localhost sayılır',
    caption:
      'Secure "yalnız HTTPS üzərindən" deməkdir. Bu adi http-dir, amma Edge pref=1-i saxlayır: http://localhost secure context sayılır. Başqa istənilən http host-da o atılardı.',
  },
  {
    title: 'document.cookie nəyi görür',
    caption:
      '/-dəki səhifədən script-lər theme və pref-i görür. sid HttpOnly-dir, csrf isə /api-yə aiddir, ona görə hər ikisi jar-da olsa da, heç biri görünmür.',
  },
  {
    title: '/me-yə request',
    caption:
      'Brauzer path-i və atributları uyğun gələn hər cookie-ni əlavə edir: theme, sid və pref. HttpOnly göndərməyə mane olmur; csrf-i evdə yalnız Path=/api saxlayır.',
  },
  {
    title: '/api/me-yə request',
    caption:
      'İndi dördü də uyğun gəlir. csrf birinci gəlir: Cookie header-ində uzun path-li cookie-lər qısa olanlardan əvvəl sıralanır.',
  },
  {
    title: 'Logout sid-i silir',
    caption:
      'Server /logout-a sid=; Max-Age=0 ilə cavab verir. Dərhal vaxtı bitən cookie jar-dan silinir: server cookie-ni məhz belə silir.',
  },
  {
    title: 'Session yoxdur',
    caption:
      '/api/me-yə növbəti request csrf, theme və pref daşıyır. sid yoxdur, ona görə server artıq bunun kim olduğunu bilmir.',
  },
  {
    title: 'Jar qərar verir, sənin kodun yox',
    caption:
      'Server cookie-ləri təyin edir, brauzer onları saxlayır və hər request ilə hansılarının gedəcəyini seçir. Atributlar qərar verir: HttpOnly gizlədir, Path daraldır, Secure HTTPS tələb edir, Max-Age=0 silir.',
  },
]

export const legend = ['diqqətdəki cookie və ya request', 'jar-da saxlanılır', 'görünür / göndərilir', 'gizlidir / saxlanılır']

export function ArticleAz() {
  return (
    <Article>
      <Section title="Zehni model">
        <p>
          Cookie <em>server</em>-in <Code>Set-Cookie</Code> ilə brauzerdən saxlamağı xahiş etdiyi kiçik dəyərdir. Brauzer
          onu sayta görə açarlanmış <Term>cookie jar</Term>-a yerləşdirir və bundan sonra hər request-də hansı cookie-lərin{' '}
          <Code>Cookie</Code> header-ində gedəcəyinə özü qərar verir. Hər cookie-nin atributları bu qərarın qaydalarıdır.{' '}
          <Term>Session</Term> isə server-in axtara biləcəyi id saxlayan həmin cookie-lərdən biridir, başqa heç nə.
        </p>
        <KeyList>
          <KeyItem swatch="bg-micro" name="Göndərilir">
            domain-i, path-i və atributları request-ə uyğun gələn hər cookie; uzun path-lər əvvəl, eyni uzunluqda isə
            köhnəsi əvvəl.
          </KeyItem>
          <KeyItem swatch="bg-neutral" name="Script-lərdən gizlidir">
            <Code>HttpOnly</Code> cookie-lər <Code>document.cookie</Code>-də heç vaxt görünmür və oradan üzərinə yazıla
            bilməz. Onlar yenə də göndərilir.
          </KeyItem>
          <KeyItem swatch="bg-stack" name="Atributlar">
            <Code>Path</Code> hara getdiyini daraldır, <Code>Secure</Code> HTTPS (və ya localhost) tələb edir,{' '}
            <Code>SameSite</Code> cross-site request-lərə qərar verir, <Code>Max-Age</Code>/<Code>Expires</Code> nə vaxt
            öləcəyinə qərar verir.
          </KeyItem>
        </KeyList>
      </Section>

      <Section title="Qaydalar">
        <Rules
          items={[
            'HttpOnly cookie-ləri yalnız server təyin edir; script-lər onları nə oxuya, nə də əvəz edə bilər.',
            'Max-Age və ya Expires olmayan cookie session cookie-dir: brauzer session-u bitəndə yox olur.',
            'Cookie-ni silmək üçün onu eyni ad, path və domain ilə və Max-Age=0 ilə yenidən təyin et.',
            'SameSite default olaraq Lax-dır: SameSite-sız cookie cross-site fetch-lərdə göndərilmir, yalnız top-level naviqasiyalarda.',
            'SameSite=None Secure ilə birlikdə olmalıdır və cookie-nin cross-site fetch ilə getməsinin yeganə yoludur.',
          ]}
        />
      </Section>

      <Section title="Bilməyə dəyən tələlər">
        <Traps>
          <Trap title="localhost Secure-un real testi deyil">
            Brauzerlər http://localhost-u secure context sayır, ona görə <Code>Secure</Code> cookie-lər orada adi http
            üzərindən işləyir. HTTPS olmayan host-a deploy olunanda eyni cookie-lər səssizcə atılır.
          </Trap>
          <Trap title="Bir adda iki cookie">
            <Code>id=root</Code> və <Code>id=api; Path=/api</Code> fərqli cookie-lərdir. <Code>/api</Code>-yə request hər
            ikisini göndərir, server-lərin çoxu isə sadəcə birincisini oxuyur.
          </Trap>
          <Trap title="HttpOnly CSRF qoruması deyil">
            HttpOnly script-lərin session-u <em>oxumasının</em> qarşısını alır. Cross-site form yenə də brauzerə onu{' '}
            <em>göndərtdirə</em> bilər; <Code>SameSite</Code> və CSRF token-ləri məhz bunun üçündür.
          </Trap>
          <Trap title="Konsol nəyi göstərir">
            Server aldığı Cookie header-ini geri qaytarır, ona görə hər sətri səhifə sıra ilə çap edir. Headless Edge-də
            lokal Node server-ə qarşı işləyir; nəticə hər dəfə eynidir.
          </Trap>
        </Traps>
      </Section>

      <Section title="Özünü yoxla">
        <div className="space-y-8">
          <Quiz
            filename="predict.js"
            question="Səhifə hər iki cookie-nin üzərinə JavaScript-dən yazmağa çalışır. Script və server nə görür?"
            code={quizzes[0].code}
            answer={quizzes[0].answer}
            explanation="theme adi cookie-dir, ona görə script onu light ilə əvəz edir. sid HttpOnly-dir: script onu nə oxuya, nə də üzərinə yaza bilər, ona görə document.cookie = 'sid=stolen' səssizcə nəzərə alınmır və server yenə sid=42 alır."
          />
          <Quiz
            filename="predict.js"
            question="İki cookie-nin hər birinin adı id-dir, biri Path=/api ilə. Hər oxuyan nə alır?"
            code={quizzes[1].code}
            answer={quizzes[1].answer}
            explanation="Səhifə /-dədir, ona görə document.cookie və /me yalnız id=root-a uyğun gəlir. /api/me hər iki path-ə uyğun gəlir və uzun path birinci sıralanır: id=api; id=root."
          />
          <Quiz
            filename="predict.js"
            question="127.0.0.1-də dörd cookie təyin olunur. Sonra localhost-dakı səhifə credentials ilə 127.0.0.1-ə fetch edir. Hansı cookie-lər çatır?"
            code={quizzes[2].code}
            answer={quizzes[2].answer}
            explanation="localhost və 127.0.0.1 fərqli saytlardır, ona görə bu fetch cross-site-dır. plain-in SameSite-ı yoxdur və default olaraq Lax-dır; Lax və Strict cross-site fetch-də heç vaxt göndərilmir. Yalnız SameSite=None; Secure gedir."
          />
        </div>
      </Section>
    </Article>
  )
}
